import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logger import log
from app.core.websocket import websocket_endpoint, WSPush, PushType
from app.api import (
    capture_router,
    inference_router,
    label_router,
    model_router,
    train_router,
    export_router,
)
from app.services import (
    capture_service,
    inference_service,
    label_service,
    model_service,
    train_service,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    log.info(f"Starting {settings.app_name} v{settings.app_version}")

    # Initialize services
    await capture_service.initialize()
    await inference_service.initialize()
    await label_service.initialize()
    await model_service.initialize()
    await train_service.initialize()

    log.info("All services initialized")

    yield

    # Shutdown
    log.info("Shutting down...")
    await capture_service.stop_capture()
    log.info("Shutdown complete")


# Create FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include routers
app.include_router(capture_router)
app.include_router(inference_router)
app.include_router(label_router)
app.include_router(model_router)
app.include_router(train_router)
app.include_router(export_router)

# WebSocket endpoints (需要单独注册，因为 websocket 路由不通过 include_router)
from app.api.capture import websocket_stream
app.add_api_websocket_route("/ws/capture", websocket_stream)

# 主 WebSocket 端点 - 使用装饰器方式
app.add_api_websocket_route("/ws", websocket_endpoint)


# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": settings.app_version,
        "capture_active": capture_service.get_current_config()["is_capturing"],
    }


# Root endpoint
@app.get("/")
async def root():
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
    )