import { publicEnv, serverEnv } from "@/lib/config/env";

export function isAppwritePublicConfigured(): boolean {
  return Boolean(publicEnv.appwriteEndpoint && publicEnv.appwriteProjectId);
}

export function isAppwriteServerConfigured(): boolean {
  return Boolean(
    publicEnv.appwriteEndpoint &&
      publicEnv.appwriteProjectId &&
      serverEnv.appwriteApiKey &&
      serverEnv.appwriteDatabaseId
  );
}

