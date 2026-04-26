import "server-only";

import { getServerDatabases, ID, Permission, Query, Role } from "@/lib/appwrite/server";
import { publicEnv, serverEnv } from "@/lib/config/env";
import type { ChatMode, ChatMessage, ProviderKey, UsageEstimate } from "@/lib/ai/contracts";

type ChatSummary = {
  $id: string;
  title: string;
  mode: ChatMode;
  model: string;
  updatedAt: string;
};

type PromptRecord = {
  $id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
};

type MessageRecord = {
  id: string;
  role: ChatMessage["role"];
  content: string;
  createdAt: string;
};

function getDatabaseId(): string | null {
  return serverEnv.appwriteDatabaseId ?? publicEnv.appwriteDatabaseId ?? null;
}

function privatePermissions(userId: string) {
  return [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId))
  ];
}

function createChatTitle(message: string): string {
  return message.slice(0, 72) || "New conversation";
}

export class ChatRepository {
  async listChats(userId: string): Promise<ChatSummary[]> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return [];
    }

    const response = await database.listDocuments(databaseId, serverEnv.appwriteChatsCollectionId, [
      Query.equal("userId", userId),
      Query.orderDesc("$updatedAt"),
      Query.limit(20)
    ]);

    return response.documents.map((document) => ({
      $id: document.$id,
      title: String(document.title ?? "Untitled"),
      mode: (document.mode as ChatMode) ?? "general",
      model: String(document.model ?? "auto"),
      updatedAt: document.$updatedAt
    }));
  }

  async ensureChatSession(params: {
    chatId?: string;
    userId: string;
    mode: ChatMode;
    model: string;
    openingMessage: string;
  }): Promise<string> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return params.chatId ?? `local-${Date.now()}`;
    }

    if (params.chatId) {
      await database.updateDocument(databaseId, serverEnv.appwriteChatsCollectionId, params.chatId, {
        mode: params.mode,
        model: params.model,
        title: createChatTitle(params.openingMessage)
      });
      return params.chatId;
    }

    const document = await database.createDocument(
      databaseId,
      serverEnv.appwriteChatsCollectionId,
      ID.unique(),
      {
        userId: params.userId,
        title: createChatTitle(params.openingMessage),
        mode: params.mode,
        model: params.model
      },
      privatePermissions(params.userId)
    );

    return document.$id;
  }

  async appendMessages(chatId: string, userId: string, messages: ChatMessage[]): Promise<void> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return;
    }

    await Promise.all(
      messages.map((message) =>
        database.createDocument(
          databaseId,
          serverEnv.appwriteMessagesCollectionId,
          ID.unique(),
          {
            chatId,
            userId,
            role: message.role,
            content: message.content,
            createdAt: message.createdAt
          },
          privatePermissions(userId)
        )
      )
    );
  }

  async listMessages(chatId: string, userId: string): Promise<MessageRecord[]> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return [];
    }

    const response = await database.listDocuments(databaseId, serverEnv.appwriteMessagesCollectionId, [
      Query.equal("chatId", chatId),
      Query.equal("userId", userId),
      Query.orderAsc("createdAt"),
      Query.limit(500)
    ]);

    return response.documents.map((document) => ({
      id: document.$id,
      role: (document.role as ChatMessage["role"]) ?? "assistant",
      content: String(document.content ?? ""),
      createdAt: String(document.createdAt ?? document.$createdAt)
    }));
  }

  async listPrompts(userId: string): Promise<PromptRecord[]> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return [];
    }

    const response = await database.listDocuments(databaseId, serverEnv.appwritePromptsCollectionId, [
      Query.equal("userId", userId),
      Query.orderDesc("$updatedAt"),
      Query.limit(30)
    ]);

    return response.documents.map((document) => ({
      $id: document.$id,
      title: String(document.title ?? "Untitled prompt"),
      content: String(document.content ?? ""),
      tags: Array.isArray(document.tags) ? document.tags.map(String) : [],
      updatedAt: document.$updatedAt
    }));
  }

  async createPrompt(params: { userId: string; title: string; content: string; tags: string[] }): Promise<void> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return;
    }

    await database.createDocument(
      databaseId,
      serverEnv.appwritePromptsCollectionId,
      ID.unique(),
      {
        userId: params.userId,
        title: params.title,
        content: params.content,
        tags: params.tags
      },
      privatePermissions(params.userId)
    );
  }

  async logUsage(params: {
    userId: string;
    chatId: string;
    provider: ProviderKey;
    modelId: string;
    usage: UsageEstimate;
  }): Promise<void> {
    const database = getServerDatabases();
    const databaseId = getDatabaseId();

    if (!database || !databaseId) {
      return;
    }

    await database.createDocument(
      databaseId,
      serverEnv.appwriteUsageCollectionId,
      ID.unique(),
      {
        userId: params.userId,
        chatId: params.chatId,
        provider: params.provider,
        modelId: params.modelId,
        inputTokens: params.usage.inputTokens,
        outputTokens: params.usage.outputTokens,
        totalCostUsd: params.usage.totalCostUsd
      },
      privatePermissions(params.userId)
    );
  }
}

export const chatRepository = new ChatRepository();
