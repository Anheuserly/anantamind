from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from fastapi_app.models.chat import ChatRequest
from fastapi_app.services.ai_router import get_ai_router

router = APIRouter(prefix="/v1/chat", tags=["chat"])


@router.post("/stream")
async def stream_chat(payload: ChatRequest) -> StreamingResponse:
    router_service = get_ai_router()
    return StreamingResponse(router_service.stream_chat(payload), media_type="text/event-stream")

