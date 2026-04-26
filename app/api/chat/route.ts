import { estimateUsage } from "@/lib/ai/cost";
import type { ChatMessage, ChatRequest, StreamEvent, UsageEstimate } from "@/lib/ai/contracts";
import { getProvider } from "@/lib/ai/provider-registry";
import { readServerSentEvents, toSsePayload } from "@/lib/ai/sse";
import { resolveModelSelection } from "@/lib/router/auto-mode";
import { chatRepository } from "@/lib/appwrite/repositories/chat-repository";
import { authenticateRequest, getBearerToken } from "@/lib/appwrite/request-auth";
import { serverEnv } from "@/lib/config/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildPromptText(messages: ChatMessage[]): string {
  return messages.map((message) => `${message.role}: ${message.content}`).join("\n");
}

async function* streamWithLocalProviders(payload: ChatRequest) {
  const resolvedModel = resolveModelSelection(payload);
  const provider = getProvider(resolvedModel.provider);

  if (!provider.isConfigured()) {
    throw new Error(`${provider.label} is not configured. Add its API key to continue.`);
  }

  for await (const token of provider.stream({
    modelId: resolvedModel.modelId,
    mode: payload.mode,
    messages: payload.messages,
    temperature: payload.mode === "code" ? 0.2 : 0.5,
    maxTokens: payload.mode === "research" ? 1800 : 1200,
    attachments: payload.attachments
  })) {
    yield {
      type: "token",
      value: token
    } satisfies StreamEvent;
  }

  return resolvedModel;
}

async function* proxyPythonStream(payload: ChatRequest, jwt?: string) {
  const response = await fetch(`${serverEnv.pythonServiceUrl}/v1/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {})
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  for await (const rawEvent of readServerSentEvents(response)) {
    yield JSON.parse(rawEvent) as StreamEvent;
  }
}

export async function POST(request: Request) {
  const payload = (await request.json()) as ChatRequest;
  const user = await authenticateRequest(request);
  const jwt = getBearerToken(request);
  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  void (async () => {
    let fullText = "";
    let persistedChatId = payload.chatId;
    let resolvedModel = resolveModelSelection(payload);
    let usage: UsageEstimate | null = null;
    let streamErrored = false;

    try {
      const latestUserMessage = [...payload.messages].reverse().find((message) => message.role === "user");

      if (user && latestUserMessage) {
        persistedChatId = await chatRepository.ensureChatSession({
          chatId: payload.chatId,
          userId: user.$id,
          mode: payload.mode,
          model: payload.model,
          openingMessage: latestUserMessage.content
        });

        await chatRepository.appendMessages(persistedChatId, user.$id, [latestUserMessage]);
      }

      const firstMetadata = {
        type: "metadata",
        resolvedModel,
        chatId: persistedChatId
      } satisfies StreamEvent;

      await writer.write(encoder.encode(toSsePayload(firstMetadata)));

      const localFallback = async () => {
        for await (const event of streamWithLocalProviders(payload)) {
          if (event.type === "token") {
            fullText += event.value;
          }

          await writer.write(encoder.encode(toSsePayload(event)));
        }
      };

      if (serverEnv.preferPythonRouter && serverEnv.pythonServiceUrl) {
        try {
          for await (const event of proxyPythonStream(payload, jwt)) {
            if (event.type === "metadata") {
              resolvedModel = event.resolvedModel;
              await writer.write(
                encoder.encode(
                  toSsePayload({
                    ...event,
                    chatId: persistedChatId ?? event.chatId
                  })
                )
              );
              continue;
            }

            if (event.type === "error") {
              streamErrored = true;
              await writer.write(encoder.encode(toSsePayload(event)));
              break;
            }

            if (event.type === "token") {
              fullText += event.value;
            }

            if (event.type === "done") {
              usage = event.usage;
            }

            await writer.write(encoder.encode(toSsePayload(event)));
          }
        } catch {
          await localFallback();
        }
      } else {
        await localFallback();
      }

      if (!fullText) {
        fullText = "No response was generated.";
      }

      if (streamErrored) {
        return;
      }

      if (!usage) {
        usage = estimateUsage(resolvedModel.provider, buildPromptText(payload.messages), fullText);
        await writer.write(
          encoder.encode(
            toSsePayload({
              type: "done",
              text: fullText,
              usage
            } satisfies StreamEvent)
          )
        );
      }

      if (user && persistedChatId) {
        const assistantMessage: ChatMessage = {
          id: globalThis.crypto?.randomUUID?.() ?? `assistant-${Date.now()}`,
          role: "assistant",
          content: fullText,
          createdAt: new Date().toISOString()
        };

        await chatRepository.appendMessages(persistedChatId, user.$id, [assistantMessage]);
        await chatRepository.logUsage({
          userId: user.$id,
          chatId: persistedChatId,
          provider: resolvedModel.provider,
          modelId: resolvedModel.modelId,
          usage
        });
      }
    } catch (error) {
      await writer.write(
        encoder.encode(
          toSsePayload({
            type: "error",
            message: error instanceof Error ? error.message : "Chat streaming failed."
          } satisfies StreamEvent)
        )
      );
    } finally {
      await writer.close();
    }
  })();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
