"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { ModeSelector } from "@/components/chat/mode-selector";
import { ModelSelector } from "@/components/chat/model-selector";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useAuth } from "@/hooks/use-auth";
import { useChatSession } from "@/hooks/use-chat-session";

export function WorkspaceShell() {
  const { user, jwt, loading, isConfigured, signOut } = useAuth();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const session = useChatSession({ jwt });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session.messages]);

  if (loading) {
    return (
      <main className="mx-auto min-h-screen max-w-7xl px-6 py-10 sm:px-8">
        <Panel className="p-8 text-sm text-muted-foreground">Loading workspace session...</Panel>
      </main>
    );
  }

  if (!isConfigured) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl px-6 py-10 sm:px-8">
        <Panel className="p-8">
          <h1 className="font-heading text-3xl font-semibold">Configure Appwrite first</h1>
          <p className="mt-4 text-muted-foreground">
            Set `NEXT_PUBLIC_APPWRITE_ENDPOINT` and `NEXT_PUBLIC_APPWRITE_PROJECT_ID` to enable auth,
            history, prompt storage, and document uploads.
          </p>
        </Panel>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto min-h-screen max-w-4xl px-6 py-10 sm:px-8">
        <Panel className="p-8">
          <h1 className="font-heading text-3xl font-semibold">Sign in to continue</h1>
          <p className="mt-4 text-muted-foreground">
            Your workspace needs an authenticated Appwrite session so we can stream responses and persist chats
            safely per user.
          </p>
          <div className="mt-6">
            <Button href="/login">Go to login</Button>
          </div>
        </Panel>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-4 py-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <ChatSidebar
          chats={session.chats}
          onApplyPrompt={session.applyPrompt}
          onNewChat={session.resetConversation}
          onOpenChat={(chatId) => void session.openChat(chatId)}
          prompts={session.prompts}
        />

        <div className="grid min-h-[calc(100vh-2rem)] grid-rows-[auto_1fr_auto] gap-4">
          <Panel className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Link className="font-heading text-2xl font-semibold tracking-tight" href="/">
                AnantaMind
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                Signed in as {user.name || user.email}. Streaming across OpenAI, Claude, and Gemini.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ModeSelector onChange={session.setMode} value={session.mode} />
              <ModelSelector onChange={session.setModel} value={session.model} />
              <Button onClick={() => void signOut()} type="button" variant="ghost">
                Sign Out
              </Button>
            </div>
          </Panel>

          <Panel className="flex min-h-[50vh] flex-col overflow-hidden p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div>
                <div className="font-heading text-xl font-semibold">Active Conversation</div>
                <div className="text-sm text-muted-foreground">
                  {session.resolvedModel
                    ? `${session.resolvedModel.provider.toUpperCase()} · ${session.resolvedModel.rationale}`
                    : "Choose a mode or let the router decide automatically."}
                </div>
              </div>
              {session.usageLabel && (
                <div className="rounded-full bg-muted px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  {session.usageLabel}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1">
              {session.messages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <div className="max-w-xl text-center">
                    <div className="font-heading text-3xl font-semibold">Start with a deep prompt</div>
                    <p className="mt-4 text-muted-foreground">
                      Ask for code generation, architectural tradeoffs, document-grounded answers, or model-routed
                      research. Attach files to prepare retrieval context before you send.
                    </p>
                  </div>
                </div>
              ) : (
                session.messages.map((message) => <ChatMessage key={message.id} message={message} />)
              )}
              <div ref={bottomRef} />
            </div>
          </Panel>

          <div>
            {session.error && <div className="mb-3 text-sm text-[#b54424]">{session.error}</div>}
            <ChatInput
              addAttachments={session.addAttachments}
              attachments={session.attachments}
              disabled={session.isStreaming}
              jwt={jwt}
              onChange={session.setInput}
              onSavePrompt={() => void session.saveInputAsPrompt()}
              onSend={() => void session.sendMessage()}
              removeAttachment={session.removeAttachment}
              value={session.input}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

