import { MODEL_CATALOG } from "@/lib/ai/catalog";
import type { ChatRequest, ProviderKey, ResolvedModel } from "@/lib/ai/contracts";
import { buildRequestContext } from "@/lib/router/request-context";
import { getConfiguredProviders } from "@/lib/ai/provider-registry";

function chooseAutoProvider(request: ChatRequest): { provider: ProviderKey; rationale: string } {
  const context = buildRequestContext(request.messages, request.mode);

  if (context.inferredMode === "code") {
    return {
      provider: getConfiguredProviders().includes("claude") ? "claude" : "openai",
      rationale: "Auto mode detected a coding task and prioritized the strongest code-focused model."
    };
  }

  if (context.inferredMode === "research") {
    return {
      provider: getConfiguredProviders().includes("gemini") ? "gemini" : "claude",
      rationale: "Auto mode detected a research-heavy task and prioritized synthesis and context depth."
    };
  }

  if ((request.attachments?.length ?? 0) > 0 && getConfiguredProviders().includes("claude")) {
    return {
      provider: "claude",
      rationale: "Attachments were present, so auto mode chose the long-context editor."
    };
  }

  return {
    provider: "openai",
    rationale: "Auto mode selected the balanced default model for general conversation."
  };
}

export function resolveModelSelection(request: ChatRequest): ResolvedModel {
  const configured = getConfiguredProviders();

  if (!configured.length) {
    return {
      selection: request.model,
      provider: "openai",
      modelId: MODEL_CATALOG.openai.defaultModelId,
      rationale: "No upstream provider keys are configured yet, so the router returned the default OpenAI profile."
    };
  }

  if (request.model !== "auto") {
    const provider = request.model;

    return {
      selection: request.model,
      provider,
      modelId: MODEL_CATALOG[provider].defaultModelId,
      rationale: "The user manually selected this provider."
    };
  }

  const { provider, rationale } = chooseAutoProvider(request);

  return {
    selection: request.model,
    provider,
    modelId: MODEL_CATALOG[provider].defaultModelId,
    rationale
  };
}

