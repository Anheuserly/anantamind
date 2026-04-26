"use client";

import { Account, Client, Databases, ID, Storage } from "appwrite";
import { publicEnv } from "@/lib/config/env";

let client: Client | null = null;

function createBrowserClient(): Client {
  const nextClient = new Client();
  nextClient.setEndpoint(publicEnv.appwriteEndpoint).setProject(publicEnv.appwriteProjectId);
  return nextClient;
}

export function getBrowserClient(): Client {
  if (!client) {
    client = createBrowserClient();
  }

  return client;
}

export function getBrowserAccount(): Account {
  return new Account(getBrowserClient());
}

export function getBrowserDatabases(): Databases {
  return new Databases(getBrowserClient());
}

export function getBrowserStorage(): Storage {
  return new Storage(getBrowserClient());
}

export { ID };

