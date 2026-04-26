import type { Attachment, ChatMessage, ChatMode } from "@/lib/ai/contracts";
import { apiFetch } from "@/services/api-client";

export type ChatSummary = {
  $id: string;
  title: string;
  mode: ChatMode;
  model: string;
  updatedAt: string;
};

export type PromptTemplate = {
  $id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
};

export async function fetchChats(jwt: string) {
  const data = await apiFetch<{ chats: ChatSummary[] }>("/api/chats", { jwt });
  return data.chats;
}

export async function fetchChatMessages(chatId: string, jwt: string) {
  const data = await apiFetch<{ messages: ChatMessage[] }>(`/api/chats/${chatId}/messages`, { jwt });
  return data.messages;
}

export async function fetchPrompts(jwt: string) {
  const data = await apiFetch<{ prompts: PromptTemplate[] }>("/api/prompts", { jwt });
  return data.prompts;
}

export async function createPrompt(
  payload: { title: string; content: string; tags: string[] },
  jwt: string
): Promise<void> {
  await apiFetch<{ ok: boolean }>("/api/prompts", {
    jwt,
    method: "POST",
    json: payload
  });
}

export async function syncDocument(attachment: Attachment, jwt: string): Promise<void> {
  await apiFetch<{ ok: boolean }>("/api/documents", {
    jwt,
    method: "POST",
    json: attachment
  });
}

