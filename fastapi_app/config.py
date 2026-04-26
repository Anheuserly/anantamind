from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "AnantaMind AI Service"
    app_env: str = Field(default="development", alias="APP_ENV")
    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:3000"], alias="CORS_ORIGINS")

    openai_api_key: str | None = Field(default=None, alias="OPENAI_API_KEY")
    openai_base_url: str = Field(default="https://api.openai.com/v1", alias="OPENAI_BASE_URL")
    openai_default_model: str = Field(default="gpt-4.1-mini", alias="OPENAI_DEFAULT_MODEL")

    anthropic_api_key: str | None = Field(default=None, alias="ANTHROPIC_API_KEY")
    anthropic_base_url: str = Field(default="https://api.anthropic.com/v1", alias="ANTHROPIC_BASE_URL")
    anthropic_default_model: str = Field(default="claude-sonnet-4-20250514", alias="ANTHROPIC_DEFAULT_MODEL")

    google_api_key: str | None = Field(default=None, alias="GOOGLE_API_KEY")
    google_base_url: str = Field(
        default="https://generativelanguage.googleapis.com/v1beta",
        alias="GOOGLE_BASE_URL",
    )
    google_default_model: str = Field(default="gemini-2.5-flash", alias="GOOGLE_DEFAULT_MODEL")

    rag_provider: str = Field(default="faiss", alias="RAG_PROVIDER")
    rag_index_path: Path = Field(default=Path("./fastapi_app/.faiss"), alias="RAG_INDEX_PATH")
    rag_embedding_provider: str = Field(default="openai", alias="RAG_EMBEDDING_PROVIDER")
    rag_embedding_model: str = Field(default="text-embedding-3-small", alias="RAG_EMBEDDING_MODEL")
    rag_top_k: int = Field(default=6, alias="RAG_TOP_K")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

