"use client";

import { useRef, useState } from "react";
import { ID, getBrowserStorage } from "@/lib/appwrite/client";
import { publicEnv } from "@/lib/config/env";
import type { Attachment } from "@/lib/ai/contracts";
import { syncDocument } from "@/services/workspace-client";

export function DocumentUpload({
  jwt,
  disabled,
  onUploaded
}: Readonly<{
  jwt: string | null;
  disabled?: boolean;
  onUploaded(attachments: Attachment[]): void;
}>) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) {
      return;
    }

    setUploading(true);

    try {
      const uploadedAttachments: Attachment[] = [];

      for (const file of Array.from(files)) {
        const fallbackAttachment: Attachment = {
          id: globalThis.crypto?.randomUUID?.() ?? `local-${Date.now()}`,
          name: file.name,
          mimeType: file.type || "application/octet-stream"
        };

        if (publicEnv.appwriteStorageBucketId && publicEnv.appwriteProjectId && publicEnv.appwriteEndpoint) {
          const storedFile = await getBrowserStorage().createFile(publicEnv.appwriteStorageBucketId, ID.unique(), file);
          const attachment: Attachment = {
            id: storedFile.$id,
            name: storedFile.name,
            mimeType: storedFile.mimeType,
            storageUrl: `${publicEnv.appwriteEndpoint}/storage/buckets/${publicEnv.appwriteStorageBucketId}/files/${storedFile.$id}/view?project=${publicEnv.appwriteProjectId}`
          };

          uploadedAttachments.push(attachment);

          if (jwt) {
            await syncDocument(attachment, jwt);
          }
        } else {
          uploadedAttachments.push(fallbackAttachment);
        }
      }

      onUploaded(uploadedAttachments);
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <>
      <input
        className="hidden"
        multiple
        onChange={(event) => void handleFiles(event.target.files)}
        ref={inputRef}
        type="file"
      />
      <button
        className="rounded-2xl border border-line bg-white/70 px-3 py-2 text-sm transition hover:bg-white disabled:opacity-60"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        type="button"
      >
        {uploading ? "Uploading..." : "Add files"}
      </button>
    </>
  );
}

