import { serverEnv } from "@/lib/config/env";
import type { ModelDescriptor, ProviderKey } from "@/lib/ai/contracts";

export const MODEL_CATALOG: Record<ProviderKey, ModelDescriptor> = {
  openai: {
    key: "openai",
    label: "OpenAI",
    description: "Strong default for general work and coding.",
    strengths: ["code", "structured output", "balanced latency"],
    defaultModelId: serverEnv.openAiDefaultModel,
    inputCostPerMillion: 0.15,
    outputCostPerMillion: 0.6
  },
  claude: {
    key: "claude",
    label: "Claude",
    description: "High-context reasoning for editing and longform tasks.",
    strengths: ["long context", "reasoning", "editing"],
    defaultModelId: serverEnv.anthropicDefaultModel,
    inputCostPerMillion: 3,
    outputCostPerMillion: 15
  },
  gemini: {
    key: "gemini",
    label: "Gemini",
    description: "Research-oriented model with strong synthesis.",
    strengths: ["research", "multimodal", "long context"],
    defaultModelId: serverEnv.googleDefaultModel,
    inputCostPerMillion: 0.35,
    outputCostPerMillion: 1.05
  }
};

