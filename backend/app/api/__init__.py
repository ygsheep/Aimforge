from app.api.capture import router as capture_router
from app.api.inference import router as inference_router
from app.api.label import router as label_router
from app.api.model import router as model_router, train_router, export_router

__all__ = [
    "capture_router",
    "inference_router",
    "label_router",
    "model_router",
    "train_router",
    "export_router",
]