import type { ChatRequest, StreamEvent } from "@/lib/ai/contracts";
import { readServerSentEvents } from "@/lib/ai/sse";

export async function streamChat(
  request: ChatRequest,
  jwt: string | null,
  onEvent: (event: StreamEvent) => void
): Promise<void> {
  const headers = new Headers({
    "Content-Type": "application/json"
  });

  if (jwt) {
    headers.set("Authorization", `Bearer ${jwt}`);
  }

  const response = await fetch("/api/chat", {
    method: "POST",
    headers,
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    throw new Error((await response.text()) || "Chat stream failed.");
  }

  for await (const event of readServerSentEvents(response)) {
    onEvent(JSON.parse(event) as StreamEvent);
  }
}

