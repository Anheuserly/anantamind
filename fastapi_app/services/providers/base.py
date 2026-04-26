from abc import ABC, abstractmethod
from collections.abc import AsyncIterator

import httpx

from fastapi_app.models.chat import Attachment, ChatMessage


class ProviderAdapter(ABC):
    def __init__(self, *, api_key: str | None, base_url: str, label: str) -> None:
        self.api_key = api_key
        self.base_url = base_url.rstrip("/")
        self.label = label

    def is_configured(self) -> bool:
        return bool(self.api_key)

    @abstractmethod
    async def stream_tokens(
        self,
        *,
        model_id: str,
        mode: str,
        messages: list[ChatMessage],
        attachments: list[Attachment],
    ) -> AsyncIterator[str]:
        raise NotImplementedError

    async def _iter_sse(self, response: httpx.Response) -> AsyncIterator[str]:
        buffer = ""

        async for chunk in response.aiter_text():
            buffer += chunk

            while "\n\n" in buffer:
                raw_event, buffer = buffer.split("\n\n", 1)
                data_lines = [line[5:].strip() for line in raw_event.splitlines() if line.startswith("data:")]

                if data_lines:
                    yield "\n".join(data_lines)

        if buffer.strip():
            data_lines = [line[5:].strip() for line in buffer.splitlines() if line.startswith("data:")]
            if data_lines:
                yield "\n".join(data_lines)

    @staticmethod
    def split_system_messages(messages: list[ChatMessage]) -> tuple[str | None, list[ChatMessage]]:
        system_chunks = [message.content for message in messages if message.role == "system" and message.content.strip()]
        remaining = [message for message in messages if message.role != "system"]
        return ("\n\n".join(system_chunks) if system_chunks else None, remaining)

