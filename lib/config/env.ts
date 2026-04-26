type PublicEnv = {
  appUrl: string;
  appwriteEndpoint: string;
  appwriteProjectId: string;
  appwriteDatabaseId: string;
  appwriteStorageBucketId: string;
  defaultChatMode: "general" | "code" | "research";
};

type ServerEnv = {
  pythonServiceUrl: string;
  preferPythonRouter: boolean;
  appwriteApiKey?: string;
  appwriteDatabaseId?: string;
  appwriteUsersCollectionId: string;
  appwriteChatsCollectionId: string;
  appwriteMessagesCollectionId: string;
  appwritePromptsCollectionId: string;
  appwriteUsageCollectionId: string;
  openAiApiKey?: string;
  openAiBaseUrl: string;
  openAiDefaultModel: string;
  anthropicApiKey?: string;
  anthropicBaseUrl: string;
  anthropicDefaultModel: string;
  googleApiKey?: string;
  googleBaseUrl: string;
  googleDefaultModel: string;
};

function getValue(key: string, fallback = ""): string {
  return process.env[key]?.trim() || fallback;
}

function getMode(value: string): PublicEnv["defaultChatMode"] {
  if (value === "code" || value === "research") {
    return value;
  }

  return "general";
}

export const publicEnv: PublicEnv = {
  appUrl: getValue("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
  appwriteEndpoint: getValue("NEXT_PUBLIC_APPWRITE_ENDPOINT"),
  appwriteProjectId: getValue("NEXT_PUBLIC_APPWRITE_PROJECT_ID"),
  appwriteDatabaseId: getValue("NEXT_PUBLIC_APPWRITE_DATABASE_ID"),
  appwriteStorageBucketId: getValue("NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID"),
  defaultChatMode: getMode(getValue("NEXT_PUBLIC_DEFAULT_CHAT_MODE", "general"))
};

export const serverEnv: ServerEnv = {
  pythonServiceUrl: getValue("PYTHON_SERVICE_URL", "http://localhost:8000"),
  preferPythonRouter: getValue("AI_ROUTER_PREFER_PYTHON", "true") === "true",
  appwriteApiKey: getValue("APPWRITE_API_KEY") || undefined,
  appwriteDatabaseId: getValue("APPWRITE_DATABASE_ID") || publicEnv.appwriteDatabaseId || undefined,
  appwriteUsersCollectionId: getValue("APPWRITE_USERS_COLLECTION_ID", "users"),
  appwriteChatsCollectionId: getValue("APPWRITE_CHATS_COLLECTION_ID", "chats"),
  appwriteMessagesCollectionId: getValue("APPWRITE_MESSAGES_COLLECTION_ID", "messages"),
  appwritePromptsCollectionId: getValue("APPWRITE_PROMPTS_COLLECTION_ID", "prompts"),
  appwriteUsageCollectionId: getValue("APPWRITE_USAGE_COLLECTION_ID", "usage_logs"),
  openAiApiKey: getValue("OPENAI_API_KEY") || undefined,
  openAiBaseUrl: getValue("OPENAI_BASE_URL", "https://api.openai.com/v1"),
  openAiDefaultModel: getValue("OPENAI_DEFAULT_MODEL", "gpt-4.1-mini"),
  anthropicApiKey: getValue("ANTHROPIC_API_KEY") || undefined,
  anthropicBaseUrl: getValue("ANTHROPIC_BASE_URL", "https://api.anthropic.com/v1"),
  anthropicDefaultModel: getValue("ANTHROPIC_DEFAULT_MODEL", "claude-sonnet-4-20250514"),
  googleApiKey: getValue("GOOGLE_API_KEY") || undefined,
  googleBaseUrl: getValue("GOOGLE_BASE_URL", "https://generativelanguage.googleapis.com/v1beta"),
  googleDefaultModel: getValue("GOOGLE_DEFAULT_MODEL", "gemini-2.5-flash")
};
