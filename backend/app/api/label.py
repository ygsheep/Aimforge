# Label API - v1.2 spec
from fastapi import APIRouter, HTTPException, Query
from typing import Optional

from app.models import (
    LabelSaveRequest, LabelListResponse,
    BatchInferRequest, BatchInferResponse,
    SuccessResponse
)
from app.services import label_service
from app.core.logger import get_logger

log = get_logger("label_api")
router = APIRouter(prefix="", tags=["label"])


@router.get("/api/annotations", response_model=SuccessResponse)
async def get_annotations(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    class_name: Optional[str] = Query(None, description="Filter by class name")
):
    """Get annotation list - v1.2 spec"""
    try:
        result = await label_service.list_annotations(
            page=page,
            page_size=page_size,
            class_name=class_name
        )
        return SuccessResponse(
            data=result,
            message="Annotations retrieved"
        )
    except Exception as e:
        log.error(f"Failed to get annotations: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/api/annotations/{frame_id}", response_model=SuccessResponse)
async def get_annotation(frame_id: str):
    """Get annotation details - v1.2 spec"""
    try:
        annotation = await label_service.get_annotation(frame_id)

        if annotation is None:
            raise HTTPException(status_code=404, detail=f"Annotation for frame '{frame_id}' not found")

        return SuccessResponse(
            data=annotation,
            message="Annotation retrieved"
        )
    except HTTPException:
        raise
    except Exception as e:
        log.error(f"Failed to get annotation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/api/annotations", response_model=SuccessResponse)
async def save_annotation(request: LabelSaveRequest):
    """Save annotation - v1.2 spec"""
    try:
        annotation_id = await label_service.save_annotation(
            frame_id=request.frame_id,
            image_path=request.image_path,
            width=request.width,
            height=request.height,
            objects=[obj.model_dump() for obj in request.objects]
        )

        return SuccessResponse(
            data={"annotation_id": annotation_id},
            message="Annotation saved"
        )
    except Exception as e:
        log.error(f"Failed to save annotation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/api/annotations/{frame_id}", response_model=SuccessResponse)
async def delete_annotation(frame_id: str):
    """Delete annotation - v1.2 spec"""
    try:
        success = await label_service.delete_annotation(frame_id)

        if not success:
            raise HTTPException(status_code=404, detail=f"Annotation for frame '{frame_id}' not found")

        return SuccessResponse(
            message="Annotation deleted"
        )
    except HTTPException:
        raise
    except Exception as e:
        log.error(f"Failed to delete annotation: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/api/annotations/batch-infer", response_model=SuccessResponse)
async def batch_infer_annotations(request: BatchInferRequest):
    """Batch inference for annotations - v1.2 spec"""
    try:
        results = await label_service.batch_infer(
            frame_ids=request.frame_ids,
            confidence=request.confidence
        )

        return SuccessResponse(
            data={"results": results},
            message="Batch inference completed"
        )
    except Exception as e:
        log.error(f"Failed to batch infer: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Legacy routes for backward compatibility
@router.get("/api/label/{frame_id}", response_model=SuccessResponse)
async def get_label_legacy(frame_id: str):
    """Get label (legacy) - v1.2 spec"""
    return await get_annotation(frame_id)


@router.get("/api/label/list", response_model=SuccessResponse)
async def list_labels_legacy(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    class_name: Optional[str] = None
):
    """List labels (legacy) - v1.2 spec"""
    return await get_annotations(page, page_size, class_name)