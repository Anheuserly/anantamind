import { OpenAIProvider } from "@/lib/ai/providers/openai";
import { AnthropicProvider } from "@/lib/ai/providers/anthropic";
import { GoogleProvider } from "@/lib/ai/providers/google";
import type { ModelProvider, ProviderKey } from "@/lib/ai/contracts";

const providers: Record<ProviderKey, ModelProvider> = {
  openai: new OpenAIProvider(),
  claude: new AnthropicProvider(),
  gemini: new GoogleProvider()
};

export function getProvider(key: ProviderKey): ModelProvider {
  return providers[key];
}

export function getConfiguredProviders(): ProviderKey[] {
  return (Object.keys(providers) as ProviderKey[]).filter((key) => providers[key].isConfigured());
}

