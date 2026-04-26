from fastapi import APIRouter
from fastapi.responses import JSONResponse

from fastapi_app.models.chat import Attachment
from fastapi_app.services.rag_service import get_rag_service

router = APIRouter(prefix="/v1/documents", tags=["documents"])


@router.post("/ingest")
async def ingest_document(attachment: Attachment) -> JSONResponse:
    rag_service = get_rag_service()
    result = await rag_service.ingest_attachment(attachment)
    return JSONResponse(result)

