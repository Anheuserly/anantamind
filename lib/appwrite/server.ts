import "server-only";

import { Account, Client, Databases, ID, Permission, Query, Role, Storage } from "node-appwrite";
import { publicEnv, serverEnv } from "@/lib/config/env";
import { isAppwriteServerConfigured } from "@/lib/appwrite/config";

export function getServerClient(): Client | null {
  if (!isAppwriteServerConfigured()) {
    return null;
  }

  return new Client()
    .setEndpoint(publicEnv.appwriteEndpoint)
    .setProject(publicEnv.appwriteProjectId)
    .setKey(serverEnv.appwriteApiKey as string);
}

export function getSessionClient(jwt: string): Client {
  return new Client().setEndpoint(publicEnv.appwriteEndpoint).setProject(publicEnv.appwriteProjectId).setJWT(jwt);
}

export async function getAuthenticatedUser(jwt?: string): Promise<{ $id: string; name?: string; email?: string } | null> {
  if (!jwt || !publicEnv.appwriteEndpoint || !publicEnv.appwriteProjectId) {
    return null;
  }

  try {
    const client = getSessionClient(jwt);
    const account = new Account(client);
    return await account.get();
  } catch {
    return null;
  }
}

export function getServerDatabases(): Databases | null {
  const client = getServerClient();
  return client ? new Databases(client) : null;
}

export function getServerStorage(): Storage | null {
  const client = getServerClient();
  return client ? new Storage(client) : null;
}

export { ID, Permission, Query, Role };
