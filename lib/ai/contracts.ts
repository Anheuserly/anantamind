export type ChatRole = "system" | "user" | "assistant";
export type ChatMode = "general" | "code" | "research";
export type ModelSelection = "auto" | "openai" | "claude" | "gemini";
export type ProviderKey = Exclude<ModelSelection, "auto">;

export type Attachment = {
  id: string;
  name: string;
  mimeType: string;
  storageUrl?: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
};

export type ChatRequest = {
  chatId?: string;
  userId?: string;
  mode: ChatMode;
  model: ModelSelection;
  promptId?: string;
  messages: ChatMessage[];
  attachments?: Attachment[];
};

export type ModelDescriptor = {
  key: ProviderKey;
  label: string;
  description: string;
  strengths: string[];
  defaultModelId: string;
  inputCostPerMillion: number;
  outputCostPerMillion: number;
};

export type ResolvedModel = {
  selection: ModelSelection;
  provider: ProviderKey;
  modelId: string;
  rationale: string;
};

export type UsageEstimate = {
  inputTokens: number;
  outputTokens: number;
  totalCostUsd: number;
};

export type ChatCompletionResult = {
  text: string;
  resolvedModel: ResolvedModel;
  usage: UsageEstimate;
};

export type StreamEvent =
  | {
      type: "metadata";
      resolvedModel: ResolvedModel;
      chatId?: string;
    }
  | {
      type: "token";
      value: string;
    }
  | {
      type: "error";
      message: string;
    }
  | {
      type: "done";
      text: string;
      usage: UsageEstimate;
    };

export type ProviderStreamRequest = {
  modelId: string;
  mode: ChatMode;
  messages: ChatMessage[];
  temperature: number;
  maxTokens: number;
  attachments?: Attachment[];
};

export interface ModelProvider {
  key: ProviderKey;
  label: string;
  isConfigured(): boolean;
  stream(request: ProviderStreamRequest): AsyncGenerator<string>;
}
