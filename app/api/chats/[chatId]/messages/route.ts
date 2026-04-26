import { NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/appwrite/request-auth";
import { chatRepository } from "@/lib/appwrite/repositories/chat-repository";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  const user = await authenticateRequest(request);

  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { chatId } = await params;
  const messages = await chatRepository.listMessages(chatId, user.$id);
  return NextResponse.json({ messages });
}

