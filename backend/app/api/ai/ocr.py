from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.services.ai.ocr_service import ocr_service
import logging

router = APIRouter(prefix="/ocr", tags=["ai"])
logger = logging.getLogger("SHESH9094_AI_OCR_API")

_MAX_FILE_BYTES = 10 * 1024 * 1024  # 10 MB

@router.post("/ingest", dependencies=[Depends(ai_rate_limit("ocr"))])
async def ingest_artifact(
    file: UploadFile = File(...),
    current_user = Depends(get_current_user)
):
    """
    Sovereign Artifact Ingestion: Digitizes physical newspaper clippings or study notes
    into the user's intelligence stream.
    """
    try:
        # ── Size pre-check via Content-Length header (fast-path rejection) ──
        content_length = file.size  # Available from UploadFile metadata (Starlette)
        if content_length is not None and content_length > _MAX_FILE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File too large. Maximum size is {_MAX_FILE_BYTES // (1024*1024)} MB.",
            )

        content = await file.read()

        # ── Secondary size check (catches cases where Content-Length was absent) ──
        if len(content) > _MAX_FILE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File too large. Maximum size is {_MAX_FILE_BYTES // (1024*1024)} MB.",
            )
        extracted_text = await ocr_service.extract_intelligence(content)
        return {
            "status": "success",
            "extracted_text": extracted_text,
            "filename": file.filename
        }
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("ocr_failure", extra={"event": "ocr_fail", "error_type": type(exc).__name__})
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="OCR processing failed. Please try again.",
        )
