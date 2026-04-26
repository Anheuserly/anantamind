from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CamelModel(BaseModel):
    model_config = ConfigDict(populate_by_name=True)


def utc_now_iso() -> str:
    return datetime.now(tz=timezone.utc).isoformat()


class Attachment(CamelModel):
    id: str
    name: str
    mime_type: str = Field(alias="mimeType")
    storage_url: str | None = Field(default=None, alias="storageUrl")


class ChatMessage(CamelModel):
    id: str | None = None
    role: Literal["system", "user", "assistant"]
    content: str
    created_at: str = Field(default_factory=utc_now_iso, alias="createdAt")


class ChatRequest(CamelModel):
    chat_id: str | None = Field(default=None, alias="chatId")
    mode: Literal["general", "code", "research"] = "general"
    model: Literal["auto", "openai", "claude", "gemini"] = "auto"
    messages: list[ChatMessage]
    attachments: list[Attachment] = Field(default_factory=list)


class ResolvedModel(CamelModel):
    selection: Literal["auto", "openai", "claude", "gemini"]
    provider: Literal["openai", "claude", "gemini"]
    model_id: str = Field(alias="modelId")
    rationale: str


class UsageEstimate(CamelModel):
    input_tokens: int = Field(alias="inputTokens")
    output_tokens: int = Field(alias="outputTokens")
    total_cost_usd: float = Field(alias="totalCostUsd")


class MetadataEvent(CamelModel):
    type: Literal["metadata"] = "metadata"
    resolved_model: ResolvedModel = Field(alias="resolvedModel")


class TokenEvent(CamelModel):
    type: Literal["token"] = "token"
    value: str


class ErrorEvent(CamelModel):
    type: Literal["error"] = "error"
    message: str


class DoneEvent(CamelModel):
    type: Literal["done"] = "done"
    text: str
    usage: UsageEstimate
