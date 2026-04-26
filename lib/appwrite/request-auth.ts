import { getAuthenticatedUser } from "@/lib/appwrite/server";

export function getBearerToken(request: Request): string | undefined {
  const header = request.headers.get("authorization");

  if (!header?.startsWith("Bearer ")) {
    return undefined;
  }

  return header.slice("Bearer ".length).trim();
}

export async function authenticateRequest(request: Request) {
  return getAuthenticatedUser(getBearerToken(request));
}

