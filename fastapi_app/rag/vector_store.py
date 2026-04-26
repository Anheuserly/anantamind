import json
from dataclasses import asdict, dataclass
from pathlib import Path

import numpy as np

try:
    import faiss  # type: ignore
except Exception:  # pragma: no cover - runtime fallback
    faiss = None


@dataclass
class ChunkRecord:
    chunk_id: str
    attachment_id: str
    attachment_name: str
    text: str


class InMemoryVectorStore:
    def __init__(self) -> None:
        self.records: list[ChunkRecord] = []
        self.vectors: np.ndarray | None = None

    @staticmethod
    def _normalize(matrix: np.ndarray) -> np.ndarray:
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        return matrix / norms

    def upsert(self, vectors: list[list[float]], records: list[ChunkRecord]) -> None:
        matrix = self._normalize(np.asarray(vectors, dtype=np.float32))
        if self.vectors is None:
            self.vectors = matrix
        else:
            self.vectors = np.vstack([self.vectors, matrix])
        self.records.extend(records)

    def search(self, vector: list[float], top_k: int, allowed_attachment_ids: set[str] | None = None) -> list[dict]:
        if self.vectors is None or not self.records:
            return []

        query = self._normalize(np.asarray([vector], dtype=np.float32))[0]
        scores = self.vectors @ query
        ranked = np.argsort(scores)[::-1]
        results = []

        for index in ranked:
            record = self.records[int(index)]
            if allowed_attachment_ids and record.attachment_id not in allowed_attachment_ids:
                continue

            results.append({"score": float(scores[int(index)]), "record": record})
            if len(results) >= top_k:
                break

        return results


class FaissVectorStore(InMemoryVectorStore):
    def __init__(self, base_path: Path) -> None:
        super().__init__()
        self.base_path = base_path
        self.base_path.mkdir(parents=True, exist_ok=True)
        self.index_path = self.base_path / "index.faiss"
        self.metadata_path = self.base_path / "records.json"
        self.index = None
        self._load()

    def _load(self) -> None:
        if faiss is None or not self.index_path.exists() or not self.metadata_path.exists():
            return

        self.index = faiss.read_index(str(self.index_path))
        records = json.loads(self.metadata_path.read_text(encoding="utf-8"))
        self.records = [ChunkRecord(**record) for record in records]

    def _normalize(self, matrix: np.ndarray) -> np.ndarray:
        return super()._normalize(matrix)

    def upsert(self, vectors: list[list[float]], records: list[ChunkRecord]) -> None:
        matrix = self._normalize(np.asarray(vectors, dtype=np.float32))

        if faiss is None:
            super().upsert(matrix.tolist(), records)
            return

        if self.index is None:
            self.index = faiss.IndexFlatIP(matrix.shape[1])

        self.index.add(matrix)
        self.records.extend(records)

        faiss.write_index(self.index, str(self.index_path))
        self.metadata_path.write_text(
            json.dumps([asdict(record) for record in self.records], ensure_ascii=True, indent=2),
            encoding="utf-8",
        )

    def search(self, vector: list[float], top_k: int, allowed_attachment_ids: set[str] | None = None) -> list[dict]:
        if faiss is None or self.index is None or not self.records:
            return super().search(vector, top_k, allowed_attachment_ids)

        matrix = self._normalize(np.asarray([vector], dtype=np.float32))
        candidate_count = min(max(top_k * 3, top_k), len(self.records))
        scores, indices = self.index.search(matrix, candidate_count)
        results: list[dict] = []

        for score, index in zip(scores[0], indices[0], strict=False):
            if index < 0:
                continue

            record = self.records[int(index)]
            if allowed_attachment_ids and record.attachment_id not in allowed_attachment_ids:
                continue

            results.append({"score": float(score), "record": record})
            if len(results) >= top_k:
                break

        return results
