import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/appwrite/request-auth";
import { chatRepository } from "@/lib/appwrite/repositories/chat-repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const prompts = await chatRepository.listPrompts(user.$id);
  return NextResponse.json({ prompts });
}

export async function POST(request: Request) {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as {
    title?: string;
    content?: string;
    tags?: string[];
  };

  if (!payload.title?.trim() || !payload.content?.trim()) {
    return NextResponse.json({ message: "Title and content are required." }, { status: 400 });
  }

  await chatRepository.createPrompt({
    userId: user.$id,
    title: payload.title.trim(),
    content: payload.content.trim(),
    tags: Array.isArray(payload.tags) ? payload.tags.map(String) : []
  });

  return NextResponse.json({ ok: true });
}

