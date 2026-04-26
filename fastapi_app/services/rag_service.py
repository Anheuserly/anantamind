from functools import lru_cache
from io import BytesIO
from pathlib import Path
from uuid import uuid4

import httpx
from pypdf import PdfReader

from fastapi_app.config import get_settings
from fastapi_app.models.chat import Attachment, ChatMessage
from fastapi_app.rag.vector_store import ChunkRecord, FaissVectorStore, InMemoryVectorStore


def split_text(text: str, *, chunk_size: int = 1400, overlap: int = 180) -> list[str]:
    cleaned = " ".join(text.split())
    if not cleaned:
        return []

    chunks: list[str] = []
    start = 0
    while start < len(cleaned):
        end = min(start + chunk_size, len(cleaned))
        chunks.append(cleaned[start:end])
        if end >= len(cleaned):
            break
        start = max(end - overlap, 0)
    return chunks


class RAGService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.vector_store = (
            FaissVectorStore(Path(self.settings.rag_index_path))
            if self.settings.rag_provider == "faiss"
            else InMemoryVectorStore()
        )

    async def _download_bytes(self, attachment: Attachment) -> bytes:
        if not attachment.storage_url:
            raise RuntimeError("Attachment storageUrl is missing.")

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
            response = await client.get(attachment.storage_url)
            response.raise_for_status()
            return response.content

    def _extract_text(self, payload: bytes, attachment: Attachment) -> str:
        filename = attachment.name.lower()

        if attachment.mime_type.startswith("text/") or filename.endswith((".txt", ".md", ".csv", ".json", ".py")):
            return payload.decode("utf-8", errors="ignore")

        if attachment.mime_type == "application/pdf" or filename.endswith(".pdf"):
            reader = PdfReader(BytesIO(payload))
            return "\n".join(page.extract_text() or "" for page in reader.pages)

        return ""

    async def _embed_texts(self, texts: list[str]) -> list[list[float]]:
        if self.settings.rag_embedding_provider != "openai" or not self.settings.openai_api_key:
            raise RuntimeError("RAG embeddings require OPENAI_API_KEY with RAG_EMBEDDING_PROVIDER=openai.")

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0)) as client:
            response = await client.post(
                f"{self.settings.openai_base_url}/embeddings",
                headers={
                    "Authorization": f"Bearer {self.settings.openai_api_key}",
                    "Content-Type": "application/json",
                },
                json={"model": self.settings.rag_embedding_model, "input": texts},
            )
            response.raise_for_status()
            payload = response.json()
            return [row["embedding"] for row in payload["data"]]

    async def ingest_attachment(self, attachment: Attachment) -> dict[str, object]:
        try:
            raw_bytes = await self._download_bytes(attachment)
            text = self._extract_text(raw_bytes, attachment)

            if not text.strip():
                return {"ok": True, "status": "skipped", "reason": "No extractable text found."}

            chunks = split_text(text)
            vectors = await self._embed_texts(chunks)
            records = [
                ChunkRecord(
                    chunk_id=str(uuid4()),
                    attachment_id=attachment.id,
                    attachment_name=attachment.name,
                    text=chunk,
                )
                for chunk in chunks
            ]
            self.vector_store.upsert(vectors, records)

            return {"ok": True, "status": "indexed", "chunks": len(chunks), "attachmentId": attachment.id}
        except Exception as exc:  # pragma: no cover - network/runtime protection
            return {"ok": False, "status": "error", "message": str(exc)}

    async def build_context(self, attachments: list[Attachment], messages: list[ChatMessage]) -> str | None:
        latest_question = next((message.content for message in reversed(messages) if message.role == "user"), "").strip()
        if not latest_question:
            return None

        try:
            query_vector = (await self._embed_texts([latest_question]))[0]
        except Exception:
            return None

        allowed_ids = {attachment.id for attachment in attachments} or None
        results = self.vector_store.search(query_vector, self.settings.rag_top_k, allowed_ids)

        if not results:
            return None

        citations = []
        for result in results:
            record: ChunkRecord = result["record"]
            citations.append(f"[{record.attachment_name}] {record.text}")

        return "Use the following retrieved context when relevant:\n\n" + "\n\n".join(citations)


@lru_cache(maxsize=1)
def get_rag_service() -> RAGService:
    return RAGService()

