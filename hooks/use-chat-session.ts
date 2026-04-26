"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import type { Attachment, ChatMessage, ChatMode, ModelSelection, ResolvedModel } from "@/lib/ai/contracts";
import { publicEnv } from "@/lib/config/env";
import { streamChat } from "@/services/chat-client";
import {
  createPrompt,
  fetchChatMessages,
  fetchChats,
  fetchPrompts,
  type ChatSummary,
  type PromptTemplate
} from "@/services/workspace-client";

type UseChatSessionArgs = {
  jwt: string | null;
};

export function useChatSession({ jwt }: UseChatSessionArgs) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ChatMode>(publicEnv.defaultChatMode);
  const [model, setModel] = useState<ModelSelection>("auto");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [chatId, setChatId] = useState<string | undefined>(undefined);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolvedModel, setResolvedModel] = useState<ResolvedModel | null>(null);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [usageLabel, setUsageLabel] = useState<string | null>(null);

  const refreshSidebar = useCallback(async () => {
    if (!jwt) {
      setChats([]);
      setPrompts([]);
      return;
    }

    const [nextChats, nextPrompts] = await Promise.all([fetchChats(jwt), fetchPrompts(jwt)]);
    setChats(nextChats);
    setPrompts(nextPrompts);
  }, [jwt]);

  useEffect(() => {
    void refreshSidebar();
  }, [refreshSidebar]);

  async function openChat(nextChatId: string) {
    if (!jwt) {
      return;
    }

    setError(null);
    const storedMessages = await fetchChatMessages(nextChatId, jwt);
    setChatId(nextChatId);
    setMessages(storedMessages);
  }

  async function sendMessage() {
    const content = input.trim();

    if (!content || isStreaming) {
      return;
    }

    setError(null);
    setUsageLabel(null);

    const timestamp = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: globalThis.crypto?.randomUUID?.() ?? `user-${Date.now()}`,
      role: "user",
      content,
      createdAt: timestamp
    };
    const assistantMessageId = globalThis.crypto?.randomUUID?.() ?? `assistant-${Date.now()}`;
    const nextMessages = [...messages, userMessage];

    setMessages([
      ...nextMessages,
      {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        createdAt: timestamp
      }
    ]);
    setInput("");
    setIsStreaming(true);

    try {
      await streamChat(
        {
          chatId,
          mode,
          model,
          messages: nextMessages,
          attachments
        },
        jwt,
        (event) => {
          if (event.type === "metadata") {
            setResolvedModel(event.resolvedModel);

            if (event.chatId) {
              setChatId(event.chatId);
            }

            return;
          }

          if (event.type === "token") {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantMessageId
                  ? {
                      ...message,
                      content: `${message.content}${event.value}`
                    }
                  : message
              )
            );
            return;
          }

          if (event.type === "done") {
            setUsageLabel(
              `${event.usage.inputTokens} in / ${event.usage.outputTokens} out / $${event.usage.totalCostUsd.toFixed(4)}`
            );
            return;
          }

          if (event.type === "error") {
            setError(event.message);
          }
        }
      );

      setAttachments([]);
      startTransition(() => {
        void refreshSidebar();
      });
    } catch (streamError) {
      const message = streamError instanceof Error ? streamError.message : "Chat request failed.";
      setError(message);
      setMessages((current) =>
        current.map((entry) =>
          entry.id === assistantMessageId
            ? {
                ...entry,
                content: `Unable to complete the request.\n\n${message}`
              }
            : entry
        )
      );
    } finally {
      setIsStreaming(false);
    }
  }

  async function saveInputAsPrompt() {
    const content = input.trim();

    if (!jwt || !content) {
      return;
    }

    await createPrompt(
      {
        title: content.slice(0, 42) || "Reusable prompt",
        content,
        tags: [mode]
      },
      jwt
    );

    startTransition(() => {
      void refreshSidebar();
    });
  }

  function resetConversation() {
    setChatId(undefined);
    setMessages([]);
    setResolvedModel(null);
    setUsageLabel(null);
    setAttachments([]);
    setError(null);
  }

  function applyPrompt(prompt: PromptTemplate) {
    setInput((current) => (current ? `${current}\n\n${prompt.content}` : prompt.content));
  }

  function addAttachments(nextAttachments: Attachment[]) {
    setAttachments((current) => [...current, ...nextAttachments]);
  }

  function removeAttachment(id: string) {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
  }

  return {
    messages,
    input,
    setInput,
    mode,
    setMode,
    model,
    setModel,
    attachments,
    addAttachments,
    removeAttachment,
    sendMessage,
    isStreaming,
    error,
    resolvedModel,
    usageLabel,
    chats,
    prompts,
    openChat,
    applyPrompt,
    resetConversation,
    saveInputAsPrompt,
    chatId
  };
}
