import json
from collections.abc import AsyncIterator

import httpx

from fastapi_app.models.chat import Attachment, ChatMessage
from fastapi_app.services.providers.base import ProviderAdapter


def _to_role(role: str) -> str:
    return "model" if role == "assistant" else "user"


class GeminiProvider(ProviderAdapter):
    async def stream_tokens(
        self,
        *,
        model_id: str,
        mode: str,
        messages: list[ChatMessage],
        attachments: list[Attachment],
    ) -> AsyncIterator[str]:
        if not self.api_key:
            raise RuntimeError("Google API key is missing.")

        system_prompt, remaining = self.split_system_messages(messages)
        payload = {
            "contents": [
                {
                    "role": _to_role(message.role),
                    "parts": [{"text": message.content}],
                }
                for message in remaining
            ],
            "generationConfig": {
                "temperature": 0.2 if mode == "code" else 0.5,
                "maxOutputTokens": 1800 if mode == "research" else 1200,
            },
        }

        if system_prompt:
            payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/models/{model_id}:streamGenerateContent",
                params={"alt": "sse", "key": self.api_key},
                headers={"Content-Type": "application/json"},
                json=payload,
            ) as response:
                response.raise_for_status()

                previous = ""
                async for event in self._iter_sse(response):
                    payload = json.loads(event)
                    text = "".join(
                        part.get("text", "")
                        for part in payload.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                    )

                    if text:
                        delta = text[len(previous) :] if text.startswith(previous) else text
                        previous = text
                        if delta:
                            yield delta
