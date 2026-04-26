"use client";

import type { ChatSummary, PromptTemplate } from "@/services/workspace-client";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/utils/format";

export function ChatSidebar({
  chats,
  prompts,
  onNewChat,
  onOpenChat,
  onApplyPrompt
}: Readonly<{
  chats: ChatSummary[];
  prompts: PromptTemplate[];
  onNewChat(): void;
  onOpenChat(chatId: string): void;
  onApplyPrompt(prompt: PromptTemplate): void;
}>) {
  return (
    <div className="flex flex-col gap-4">
      <Panel className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="font-heading text-lg font-semibold">Workspace</div>
            <div className="text-sm text-muted-foreground">Chats, prompts, and context</div>
          </div>
          <Button onClick={onNewChat} type="button" variant="ghost">
            New
          </Button>
        </div>

        <div className="space-y-3">
          {chats.length === 0 ? (
            <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              No saved chats yet. Your next streamed response will create one automatically.
            </div>
          ) : (
            chats.map((chat) => (
              <button
                className="w-full rounded-2xl border border-line bg-white/70 px-4 py-3 text-left transition hover:bg-white"
                key={chat.$id}
                onClick={() => onOpenChat(chat.$id)}
                type="button"
              >
                <div className="font-medium">{chat.title}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {chat.mode} · {formatRelativeTime(chat.updatedAt)}
                </div>
              </button>
            ))
          )}
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="mb-4">
          <div className="font-heading text-lg font-semibold">Prompt Library</div>
          <div className="text-sm text-muted-foreground">Reusable instructions for your team</div>
        </div>

        <div className="space-y-3">
          {prompts.length === 0 ? (
            <div className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              Save a prompt from the composer to build your reusable library.
            </div>
          ) : (
            prompts.map((prompt) => (
              <button
                className="w-full rounded-2xl border border-line bg-white/70 px-4 py-3 text-left transition hover:bg-white"
                key={prompt.$id}
                onClick={() => onApplyPrompt(prompt)}
                type="button"
              >
                <div className="font-medium">{prompt.title}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {prompt.tags.map((tag) => (
                    <span className="rounded-full bg-muted px-2 py-1 text-[11px] uppercase tracking-[0.12em]" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}

