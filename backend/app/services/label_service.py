# Label Service - v1.2 spec
import json
from typing import List, Optional
from datetime import datetime
from pathlib import Path
from loguru import logger
from app.core.logger import get_logger
from app.core.config import settings

log = get_logger("label")


class LabelService:
    """Label/Annotation Service - v1.2 spec"""

    def __init__(self):
        self._annotations_dir = settings.datasets_dir / "annotations"
        self._annotations_dir.mkdir(parents=True, exist_ok=True)

    def _get_annotation_path(self, frame_id: str) -> Path:
        """Get annotation file path for a frame"""
        return self._annotations_dir / f"{frame_id}.json"

    async def initialize(self):
        """Initialize label service"""
        log.info("Label service initialized")

    async def save_annotation(self, frame_id: str, image_path: str,
                            width: int, height: int, objects: List[dict]) -> str:
        """Save annotation - v1.2 spec"""
        annotation_id = f"ann_{frame_id}"

        annotation_data = {
            "frame_id": frame_id,
            "image_path": image_path,
            "width": width,
            "height": height,
            "objects": objects,
            "created_at": datetime.now().isoformat(),
            "updated_at": datetime.now().isoformat()
        }

        # Save to file
        path = self._get_annotation_path(frame_id)
        path.write_text(json.dumps(annotation_data, indent=2), encoding='utf-8')

        log.info(f"Saved annotation for frame {frame_id}")
        return annotation_id

    async def get_annotation(self, frame_id: str) -> Optional[dict]:
        """Get annotation by frame_id - v1.2 spec"""
        path = self._get_annotation_path(frame_id)

        if not path.exists():
            return None

        try:
            data = json.loads(path.read_text(encoding='utf-8'))
            return data
        except Exception as e:
            log.error(f"Failed to load annotation: {e}")
            return None

    async def delete_annotation(self, frame_id: str) -> bool:
        """Delete annotation - v1.2 spec"""
        path = self._get_annotation_path(frame_id)

        if path.exists():
            path.unlink()
            log.info(f"Deleted annotation for frame {frame_id}")
            return True

        return False

    async def list_annotations(self, page: int = 1, page_size: int = 20,
                              class_name: Optional[str] = None) -> dict:
        """List annotations - v1.2 spec"""
        annotations = []
        total = 0

        try:
            # Get all annotation files
            files = list(self._annotations_dir.glob("*.json"))
            total = len(files)

            # Paginate
            start = (page - 1) * page_size
            end = start + page_size
            paginated_files = files[start:end]

            for f in paginated_files:
                try:
                    data = json.loads(f.read_text(encoding='utf-8'))

                    # Filter by class_name if specified
                    if class_name:
                        objects = data.get("objects", [])
                        if not any(obj.get("class_name") == class_name for obj in objects):
                            continue

                    annotations.append(data)
                except Exception as e:
                    log.error(f"Failed to load {f}: {e}")

        except Exception as e:
            log.error(f"Failed to list annotations: {e}")

        return {
            "items": annotations,
            "total": total,
            "page": page,
            "page_size": page_size
        }

    async def batch_infer(self, frame_ids: List[str], confidence: float = 0.5) -> List[dict]:
        """Batch inference for annotations - v1.2 spec"""
        from app.services import inference_service

        results = []

        for frame_id in frame_ids:
            # Get frame path
            frame_path = settings.datasets_dir / "frames" / f"{frame_id}.jpg"

            if not frame_path.exists():
                results.append({
                    "frame_id": frame_id,
                    "detections": [],
                    "error": "Frame not found"
                })
                continue

            try:
                # Read image as base64
                import base64
                with open(frame_path, 'rb') as f:
                    image_b64 = base64.b64encode(f.read()).decode('utf-8')

                # Run inference
                result = await inference_service.infer(image_b64, confidence)

                results.append({
                    "frame_id": frame_id,
                    "detections": result.get("detections", [])
                })
            except Exception as e:
                log.error(f"Failed to infer frame {frame_id}: {e}")
                results.append({
                    "frame_id": frame_id,
                    "detections": [],
                    "error": str(e)
                })

        return results


# Global service instance
label_service = LabelService()