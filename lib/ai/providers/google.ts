import type { ModelProvider, ProviderStreamRequest } from "@/lib/ai/contracts";
import { buildSystemPrompt } from "@/lib/ai/system-prompts";
import { serverEnv } from "@/lib/config/env";
import { readServerSentEvents } from "@/lib/ai/sse";

function toGeminiRole(role: "user" | "assistant"): "user" | "model" {
  return role === "assistant" ? "model" : "user";
}

function diffSuffix(previous: string, next: string): string {
  if (next.startsWith(previous)) {
    return next.slice(previous.length);
  }

  return next;
}

export class GoogleProvider implements ModelProvider {
  readonly key = "gemini" as const;
  readonly label = "Gemini";

  isConfigured(): boolean {
    return Boolean(serverEnv.googleApiKey);
  }

  async *stream(request: ProviderStreamRequest): AsyncGenerator<string> {
    if (!serverEnv.googleApiKey) {
      throw new Error("Google API key is missing.");
    }

    const endpoint = `${serverEnv.googleBaseUrl}/models/${request.modelId}:streamGenerateContent?alt=sse&key=${serverEnv.googleApiKey}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt(request.mode, request.attachments) }]
        },
        contents: request.messages
          .filter((message) => message.role !== "system")
          .map((message) => ({
            role: toGeminiRole(message.role === "assistant" ? "assistant" : "user"),
            parts: [{ text: message.content }]
          })),
        generationConfig: {
          temperature: request.temperature,
          maxOutputTokens: request.maxTokens
        }
      })
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    let previous = "";

    for await (const event of readServerSentEvents(response)) {
      const payload = JSON.parse(event) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{ text?: string }>;
          };
        }>;
      };

      const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";

      if (text) {
        const delta = diffSuffix(previous, text);
        previous = text;

        if (delta) {
          yield delta;
        }
      }
    }
  }
}

