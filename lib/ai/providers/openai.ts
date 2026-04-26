import type { ModelProvider, ProviderStreamRequest } from "@/lib/ai/contracts";
import { buildSystemPrompt } from "@/lib/ai/system-prompts";
import { serverEnv } from "@/lib/config/env";
import { readServerSentEvents } from "@/lib/ai/sse";

export class OpenAIProvider implements ModelProvider {
  readonly key = "openai" as const;
  readonly label = "OpenAI";

  isConfigured(): boolean {
    return Boolean(serverEnv.openAiApiKey);
  }

  async *stream(request: ProviderStreamRequest): AsyncGenerator<string> {
    if (!serverEnv.openAiApiKey) {
      throw new Error("OpenAI API key is missing.");
    }

    const response = await fetch(`${serverEnv.openAiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serverEnv.openAiApiKey}`
      },
      body: JSON.stringify({
        model: request.modelId,
        stream: true,
        temperature: request.temperature,
        max_tokens: request.maxTokens,
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(request.mode, request.attachments)
          },
          ...request.messages.map((message) => ({
            role: message.role,
            content: message.content
          }))
        ]
      })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    for await (const event of readServerSentEvents(response)) {
      if (event === "[DONE]") {
        break;
      }

      const payload = JSON.parse(event) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      const token = payload.choices?.[0]?.delta?.content;

      if (token) {
        yield token;
      }
    }
  }
}

