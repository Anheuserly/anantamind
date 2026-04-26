from functools import lru_cache
from typing import Literal

from fastapi_app.config import get_settings
from fastapi_app.models.chat import (
    ChatMessage,
    ChatRequest,
    DoneEvent,
    ErrorEvent,
    MetadataEvent,
    ResolvedModel,
    TokenEvent,
    UsageEstimate,
)
from fastapi_app.services.providers.anthropic_provider import AnthropicProvider
from fastapi_app.services.providers.gemini_provider import GeminiProvider
from fastapi_app.services.providers.openai_provider import OpenAIProvider
from fastapi_app.services.rag_service import get_rag_service


def estimate_tokens(text: str) -> int:
    return max(1, (len(text) + 3) // 4)


def estimate_usage(provider: str, prompt_text: str, completion_text: str) -> UsageEstimate:
    pricing = {
        "openai": (0.15, 0.6),
        "claude": (3.0, 15.0),
        "gemini": (0.35, 1.05),
    }
    input_rate, output_rate = pricing[provider]
    input_tokens = estimate_tokens(prompt_text)
    output_tokens = estimate_tokens(completion_text)
    total_cost = (input_tokens / 1_000_000) * input_rate + (output_tokens / 1_000_000) * output_rate

    return UsageEstimate(inputTokens=input_tokens, outputTokens=output_tokens, totalCostUsd=round(total_cost, 6))


class AIRouterService:
    def __init__(self) -> None:
        settings = get_settings()
        self.settings = settings
        self.providers = {
            "openai": OpenAIProvider(
                api_key=settings.openai_api_key,
                base_url=settings.openai_base_url,
                label="OpenAI",
            ),
            "claude": AnthropicProvider(
                api_key=settings.anthropic_api_key,
                base_url=settings.anthropic_base_url,
                label="Claude",
            ),
            "gemini": GeminiProvider(
                api_key=settings.google_api_key,
                base_url=settings.google_base_url,
                label="Gemini",
            ),
        }
        self.rag_service = get_rag_service()

    def _configured_providers(self) -> list[Literal["openai", "claude", "gemini"]]:
        return [key for key, provider in self.providers.items() if provider.is_configured()]

    def _pick_auto_provider(self, payload: ChatRequest) -> tuple[Literal["openai", "claude", "gemini"], str]:
        latest_message = next((message.content.lower() for message in reversed(payload.messages) if message.role == "user"), "")

        if payload.mode == "code" or any(keyword in latest_message for keyword in ["debug", "python", "typescript", "api", "bug"]):
            return ("claude" if "claude" in self._configured_providers() else "openai", "Detected a coding task.")

        if payload.mode == "research" or any(keyword in latest_message for keyword in ["compare", "benchmark", "research", "report"]):
            return ("gemini" if "gemini" in self._configured_providers() else "claude", "Detected a research-heavy task.")

        if payload.attachments and "claude" in self._configured_providers():
            return ("claude", "Attachments were present, so the router selected the long-context model.")

        return ("openai", "Selected the balanced default model for general conversation.")

    def resolve_model(self, payload: ChatRequest) -> ResolvedModel:
        configured = self._configured_providers()
        catalog = {
            "openai": self.settings.openai_default_model,
            "claude": self.settings.anthropic_default_model,
            "gemini": self.settings.google_default_model,
        }

        if payload.model != "auto":
            provider = payload.model if payload.model in configured else configured[0] if configured else "openai"
            rationale = (
                "The manually selected provider was used."
                if payload.model == provider
                else "The manually selected provider was unavailable, so the router used the first configured fallback."
            )
            return ResolvedModel(selection=payload.model, provider=provider, modelId=catalog[provider], rationale=rationale)

        provider, rationale = self._pick_auto_provider(payload)
        if provider not in configured and configured:
            provider = configured[0]
            rationale = "Auto mode fell back to the first configured provider because the preferred provider was unavailable."

        return ResolvedModel(selection="auto", provider=provider, modelId=catalog[provider], rationale=rationale)

    def _build_system_prompt(self, payload: ChatRequest, rag_context: str | None) -> str:
        base = "You are AnantaMind, an enterprise AI workspace assistant. Be direct, precise, and production-minded."

        if payload.mode == "code":
            mode_prompt = "Prioritize maintainability, edge cases, and deployable implementation detail."
        elif payload.mode == "research":
            mode_prompt = "Structure answers with comparison, tradeoffs, and explicit uncertainty."
        else:
            mode_prompt = "Balance speed, clarity, and good judgment."

        if rag_context:
            return f"{base} {mode_prompt}\n\n{rag_context}"

        return f"{base} {mode_prompt}"

    async def stream_chat(self, payload: ChatRequest):
        full_text = ""

        try:
            resolved = self.resolve_model(payload)
            rag_context = await self.rag_service.build_context(payload.attachments, payload.messages)
            messages = [ChatMessage(role="system", content=self._build_system_prompt(payload, rag_context))]
            messages.extend(payload.messages)

            yield self._to_sse(MetadataEvent(resolvedModel=resolved))

            provider = self.providers[resolved.provider]
            async for token in provider.stream_tokens(
                model_id=resolved.model_id,
                mode=payload.mode,
                messages=messages,
                attachments=payload.attachments,
            ):
                full_text += token
                yield self._to_sse(TokenEvent(value=token))

            prompt_text = "\n".join(f"{message.role}: {message.content}" for message in messages)
            usage = estimate_usage(resolved.provider, prompt_text, full_text)
            yield self._to_sse(DoneEvent(text=full_text, usage=usage))
        except Exception as exc:
            yield self._to_sse(ErrorEvent(message=str(exc)))

    @staticmethod
    def _to_sse(event) -> str:
        return f"data: {event.model_dump_json(by_alias=True)}\n\n"


@lru_cache(maxsize=1)
def get_ai_router() -> AIRouterService:
    return AIRouterService()
