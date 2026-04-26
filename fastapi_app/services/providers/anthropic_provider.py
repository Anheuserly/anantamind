import json
from collections.abc import AsyncIterator

import httpx

from fastapi_app.models.chat import Attachment, ChatMessage
from fastapi_app.services.providers.base import ProviderAdapter


class AnthropicProvider(ProviderAdapter):
    async def stream_tokens(
        self,
        *,
        model_id: str,
        mode: str,
        messages: list[ChatMessage],
        attachments: list[Attachment],
    ) -> AsyncIterator[str]:
        if not self.api_key:
            raise RuntimeError("Anthropic API key is missing.")

        system_prompt, remaining = self.split_system_messages(messages)
        payload = {
            "model": model_id,
            "stream": True,
            "temperature": 0.2 if mode == "code" else 0.5,
            "max_tokens": 1800 if mode == "research" else 1200,
            "messages": [
                {
                    "role": "assistant" if message.role == "assistant" else "user",
                    "content": message.content,
                }
                for message in remaining
            ],
        }

        if system_prompt:
            payload["system"] = system_prompt

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/messages",
                headers={
                    "x-api-key": self.api_key,
                    "anthropic-version": "2023-06-01",
                    "Content-Type": "application/json",
                },
                json=payload,
            ) as response:
                response.raise_for_status()

                async for event in self._iter_sse(response):
                    payload = json.loads(event)

                    if payload.get("type") == "content_block_delta":
                        token = payload.get("delta", {}).get("text")
                        if token:
                            yield token
