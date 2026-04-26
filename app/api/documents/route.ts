import { NextResponse } from "next/server";
import { authenticateRequest, getBearerToken } from "@/lib/appwrite/request-auth";
import { serverEnv } from "@/lib/config/env";
import type { Attachment } from "@/lib/ai/contracts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as Attachment;

  try {
    const response = await fetch(`${serverEnv.pythonServiceUrl}/v1/documents/ingest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(getBearerToken(request) ? { Authorization: `Bearer ${getBearerToken(request)}` } : {})
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      return NextResponse.json({ ok: true, synced: false }, { status: 202 });
    }
  } catch {
    return NextResponse.json({ ok: true, synced: false }, { status: 202 });
  }

  return NextResponse.json({ ok: true, synced: true });
}

