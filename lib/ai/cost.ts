import { MODEL_CATALOG } from "@/lib/ai/catalog";
import type { ProviderKey, UsageEstimate } from "@/lib/ai/contracts";

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateUsage(provider: ProviderKey, promptText: string, completionText: string): UsageEstimate {
  const model = MODEL_CATALOG[provider];
  const inputTokens = estimateTokens(promptText);
  const outputTokens = estimateTokens(completionText);
  const inputCost = (inputTokens / 1_000_000) * model.inputCostPerMillion;
  const outputCost = (outputTokens / 1_000_000) * model.outputCostPerMillion;

  return {
    inputTokens,
    outputTokens,
    totalCostUsd: Number((inputCost + outputCost).toFixed(6))
  };
}

