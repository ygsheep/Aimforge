import os
from pathlib import Path
from typing import Optional
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings"""

    # App
    app_name: str = "AimForge"
    app_version: str = "0.1.0"
    debug: bool = True

    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: list[str] = ["http://localhost:1420", "http://localhost:5173"]

    # Paths
    base_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent)
    models_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "models")
    datasets_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "datasets")
    logs_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "logs")

    # TensorRT - use base_dir instead of models_dir to avoid circular reference
    trt_model_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "models" / "trt")
    onnx_model_dir: Path = Field(default_factory=lambda: Path(__file__).parent.parent / "models" / "onnx")

    # Capture settings
    default_fps: int = 30
    max_fps: int = 60
    jpeg_quality: int = 85

    # Inference settings
    default_conf_threshold: float = 0.25
    default_iou_threshold: float = 0.45
    default_img_size: int = 640

    # Training settings
    default_batch_size: int = 16
    default_epochs: int = 100
    default_learning_rate: float = 0.001

    # LLM settings
    llm_default_backend: str = "openai"  # openai, deepseek, glm, llama
    llama_model_path: Optional[str] = None

    # Database
    database_url: str = "sqlite+aiosqlite:///aimforge.db"

    # WebSocket
    ws_heartbeat_interval: int = 30
    ws_message_queue_size: int = 100

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()


# Create directories if not exist
def init_directories():
    """Initialize required directories"""
    for dir_path in [settings.models_dir, settings.datasets_dir, settings.logs_dir,
                     settings.trt_model_dir, settings.onnx_model_dir]:
        dir_path.mkdir(parents=True, exist_ok=True)


init_directories()