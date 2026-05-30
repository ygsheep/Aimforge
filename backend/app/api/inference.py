# Inference API - v1.2 spec
from fastapi import APIRouter, HTTPException

from app.models import (
    InferenceRequest, InferenceResponse,
    BatchInferenceRequest, BatchInferenceResponse,
    InferenceStats,
    SuccessResponse
)
from app.services import inference_service
from app.core.logger import get_logger

log = get_logger("inference_api")
router = APIRouter(prefix="/api/inference", tags=["inference"])


@router.post("/run", response_model=SuccessResponse)
async def run_inference(request: InferenceRequest):
    """Run inference - v1.2 spec"""
    try:
        result = await inference_service.infer(
            image=request.image,
            confidence=request.confidence,
            iou_threshold=request.iou_threshold
        )
        return SuccessResponse(
            data=result,
            message="Inference completed"
        )
    except Exception as e:
        log.error(f"Inference error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/batch", response_model=SuccessResponse)
async def batch_inference(request: BatchInferenceRequest):
    """Batch inference - v1.2 spec"""
    try:
        result = await inference_service.batch_infer(
            images=request.images,
            confidence=request.confidence
        )
        return SuccessResponse(
            data=result,
            message="Batch inference completed"
        )
    except Exception as e:
        log.error(f"Batch inference error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats", response_model=SuccessResponse)
async def get_inference_stats():
    """Get inference statistics - v1.2 spec"""
    try:
        stats = inference_service.get_stats()
        return SuccessResponse(
            data=stats,
            message="Stats retrieved"
        )
    except Exception as e:
        log.error(f"Failed to get stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))