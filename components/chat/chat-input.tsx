"use client";

import type { Attachment } from "@/lib/ai/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DocumentUpload } from "@/components/chat/document-upload";

export function ChatInput({
  value,
  onChange,
  onSend,
  onSavePrompt,
  attachments,
  removeAttachment,
  addAttachments,
  disabled,
  jwt
}: Readonly<{
  value: string;
  onChange(value: string): void;
  onSend(): void;
  onSavePrompt(): void;
  attachments: Attachment[];
  removeAttachment(id: string): void;
  addAttachments(attachments: Attachment[]): void;
  disabled: boolean;
  jwt: string | null;
}>) {
  return (
    <div className="glass-panel rounded-[28px] border border-line p-4">
      {attachments.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <button
              className="rounded-full border border-line bg-white/70 px-3 py-1.5 text-xs"
              key={attachment.id}
              onClick={() => removeAttachment(attachment.id)}
              type="button"
            >
              {attachment.name} x
            </button>
          ))}
        </div>
      )}
      <Textarea
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            onSend();
          }
        }}
        placeholder="Ask AnantaMind to architect, debug, research, or synthesize..."
        value={value}
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <DocumentUpload disabled={disabled} jwt={jwt} onUploaded={addAttachments} />
          <Button disabled={!value.trim()} onClick={onSavePrompt} type="button" variant="ghost">
            Save prompt
          </Button>
        </div>
        <Button disabled={disabled || !value.trim()} onClick={onSend} type="button">
          {disabled ? "Streaming..." : "Send"}
        </Button>
      </div>
    </div>
  );
}

