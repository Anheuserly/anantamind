import json
from collections.abc import AsyncIterator

import httpx

from fastapi_app.models.chat import Attachment, ChatMessage
from fastapi_app.services.providers.base import ProviderAdapter


class OpenAIProvider(ProviderAdapter):
    async def stream_tokens(
        self,
        *,
        model_id: str,
        mode: str,
        messages: list[ChatMessage],
        attachments: list[Attachment],
    ) -> AsyncIterator[str]:
        if not self.api_key:
            raise RuntimeError("OpenAI API key is missing.")

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model_id,
                    "stream": True,
                    "temperature": 0.2 if mode == "code" else 0.5,
                    "messages": [{"role": message.role, "content": message.content} for message in messages],
                },
            ) as response:
                response.raise_for_status()

                async for event in self._iter_sse(response):
                    if event == "[DONE]":
                        break

                    payload = json.loads(event)
                    token = payload.get("choices", [{}])[0].get("delta", {}).get("content")

                    if token:
                        yield token
