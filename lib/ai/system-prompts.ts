import type { Attachment, ChatMode } from "@/lib/ai/contracts";

function attachmentInstructions(attachments?: Attachment[]): string {
  if (!attachments?.length) {
    return "No attachments are currently available.";
  }

  const names = attachments.map((attachment) => `${attachment.name} (${attachment.mimeType})`);
  return `The request includes uploaded documents: ${names.join(", ")}. Use them when relevant and be explicit when information is inferred.`;
}

export function buildSystemPrompt(mode: ChatMode, attachments?: Attachment[]): string {
  const base = "You are AnantaMind, an enterprise-grade AI workspace assistant. Be direct, accurate, and production-minded.";

  if (mode === "code") {
    return `${base} Prioritize code quality, edge cases, security, and deployable implementation details. ${attachmentInstructions(attachments)}`;
  }

  if (mode === "research") {
    return `${base} Structure answers clearly, compare options, call out uncertainty, and surface tradeoffs. ${attachmentInstructions(attachments)}`;
  }

  return `${base} Balance clarity, speed, and thoughtful reasoning. ${attachmentInstructions(attachments)}`;
}

