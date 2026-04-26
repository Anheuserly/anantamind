import type { ModelProvider, ProviderStreamRequest } from "@/lib/ai/contracts";
import { buildSystemPrompt } from "@/lib/ai/system-prompts";
import { serverEnv } from "@/lib/config/env";
import { readServerSentEvents } from "@/lib/ai/sse";

export class AnthropicProvider implements ModelProvider {
  readonly key = "claude" as const;
  readonly label = "Claude";

  isConfigured(): boolean {
    return Boolean(serverEnv.anthropicApiKey);
  }

  async *stream(request: ProviderStreamRequest): AsyncGenerator<string> {
    if (!serverEnv.anthropicApiKey) {
      throw new Error("Anthropic API key is missing.");
    }

    const response = await fetch(`${serverEnv.anthropicBaseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": serverEnv.anthropicApiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: request.modelId,
        system: buildSystemPrompt(request.mode, request.attachments),
        stream: true,
        max_tokens: request.maxTokens,
        temperature: request.temperature,
        messages: request.messages
          .filter((message) => message.role !== "system")
          .map((message) => ({
            role: message.role === "assistant" ? "assistant" : "user",
            content: message.content
          }))
      })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    for await (const event of readServerSentEvents(response)) {
      const payload = JSON.parse(event) as {
        type?: string;
        delta?: {
          text?: string;
        };
      };

      if (payload.type === "content_block_delta" && payload.delta?.text) {
        yield payload.delta.text;
      }
    }
  }
}

