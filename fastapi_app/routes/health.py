from fastapi import APIRouter

from fastapi_app.config import get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
async def healthcheck() -> dict[str, object]:
    settings = get_settings()
    return {
        "ok": True,
        "environment": settings.app_env,
        "rag_provider": settings.rag_provider,
        "providers": {
            "openai": bool(settings.openai_api_key),
            "claude": bool(settings.anthropic_api_key),
            "gemini": bool(settings.google_api_key),
        },
    }

