import type { ChatMessage, ChatMode } from "@/lib/ai/contracts";

const CODE_HINTS = [
  "debug",
  "typescript",
  "python",
  "api",
  "refactor",
  "stack trace",
  "code",
  "sql",
  "bug"
];

const RESEARCH_HINTS = [
  "compare",
  "research",
  "analyse",
  "analyze",
  "benchmark",
  "sources",
  "market",
  "report",
  "study"
];

export type RequestContext = {
  lastUserMessage: string;
  inferredMode: ChatMode;
  estimatedPromptTokens: number;
};

export function buildRequestContext(messages: ChatMessage[], selectedMode: ChatMode): RequestContext {
  const lastUserMessage =
    [...messages].reverse().find((message) => message.role === "user")?.content.trim() ?? "";

  if (selectedMode !== "general") {
    return {
      lastUserMessage,
      inferredMode: selectedMode,
      estimatedPromptTokens: Math.max(1, Math.ceil(lastUserMessage.length / 4))
    };
  }

  const lowercase = lastUserMessage.toLowerCase();
  const inferredMode = CODE_HINTS.some((hint) => lowercase.includes(hint))
    ? "code"
    : RESEARCH_HINTS.some((hint) => lowercase.includes(hint))
      ? "research"
      : "general";

  return {
    lastUserMessage,
    inferredMode,
    estimatedPromptTokens: Math.max(1, Math.ceil(lastUserMessage.length / 4))
  };
}

