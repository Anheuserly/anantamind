import type { ChatMessage as ChatMessageType } from "@/lib/ai/contracts";
import { MessageContent } from "@/components/chat/message-content";
import { cn } from "@/utils/cn";

export function ChatMessage({ message }: Readonly<{ message: ChatMessageType }>) {
  const isAssistant = message.role === "assistant";

  return (
    <div className={cn("flex", isAssistant ? "justify-start" : "justify-end")}>
      <div
        className={cn(
          "max-w-3xl rounded-[28px] px-5 py-4",
          isAssistant ? "glass-panel border border-line text-foreground" : "bg-[#15212d] text-white"
        )}
      >
        <div className="mb-3 font-mono text-xs uppercase tracking-[0.18em] opacity-70">
          {isAssistant ? "Assistant" : "You"}
        </div>
        <MessageContent content={message.content} />
      </div>
    </div>
  );
}

