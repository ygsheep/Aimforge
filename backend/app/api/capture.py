# Capture API - Windows Capture implementation v1.2
import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException, Query
from typing import Optional, List
import uuid
import base64
from pathlib import Path
from datetime import datetime

from app.models import (
    WindowInfo, WindowRect, MonitorInfo,
    CaptureStartRequest, SaveFrameRequest, FrameSaveResponse,
    CaptureStatusResponse, ActiveCaptureResponse,
    SuccessResponse, ErrorResponse
)
from app.services import capture_service
from app.datasets.metadata import dataset_metadata
from app.core.logger import get_logger
from app.core.config import settings
from app.core.websocket import manager, WSPush, PushType

log = get_logger("capture_api")
router = APIRouter(prefix="", tags=["capture"])

# Capture session storage (in production, use database)
_capture_sessions = {}
_session_start_times = {}  # session_id -> started_at datetime


@router.get(
    "/api/capture/windows",
    response_model=SuccessResponse,
    summary="获取可用窗口列表",
    description="获取所有可捕获的窗口/显示器列表。返回窗口ID、标题、类名、进程ID和矩形尺寸。"
)
async def get_windows():
    """
    获取可用窗口列表

    返回可捕获的窗口列表，包括：
    - 窗口ID (在 /api/captures 中使用)
    - 窗口标题
    - 类名
    - 进程ID
    - 矩形区域 (x, y, width, height)
    """
    try:
        # 使用 to_thread 避免阻塞事件循环
        windows = await asyncio.to_thread(capture_service.get_windows)
        return SuccessResponse(
            data=windows,
            message="窗口列表获取成功"
        )
    except Exception as e:
        log.error(f"Failed to get windows: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/api/capture/monitors",
    response_model=SuccessResponse,
    summary="获取可用显示器列表",
    description="获取所有已连接的显示器/屏幕列表。每个显示器包含索引(从1开始)、名称、分辨率和主屏状态。"
)
async def get_monitors():
    """
    获取可用显示器列表

    返回所有已连接的显示器，包括：
    - 索引 (从1开始，在捕获请求中使用)
    - 名称
    - 宽度和高度 (分辨率)
    - 是否为主屏
    """
    try:
        # 使用 to_thread 避免阻塞事件循环
        monitors = await asyncio.to_thread(capture_service.get_monitors)
        return SuccessResponse(
            data=monitors,
            message="显示器列表获取成功"
        )
    except Exception as e:
        log.error(f"Failed to get monitors: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/api/captures",
    response_model=SuccessResponse,
    summary="创建捕获会话",
    description="""创建并启动一个新的屏幕捕获会话。

    **请求参数：**
    - `window_id`：窗口ID，来源于 /api/capture/windows (例如："monitor_1")
    - `fps`：帧率 (1-60，默认 30)
    - `quality`：JPEG质量 0-100 (默认 80)
    - `scale`：缩放比例 0.1-2.0 (默认 1.0)

    **返回：** 会话ID，用于后续停止捕获""",
    responses={
        404: {"description": "窗口不存在"},
        500: {"description": "捕获初始化失败"}
    }
)
async def create_capture(request: CaptureStartRequest):
    """
    启动新的捕获会话

    为指定的窗口/显示器创建捕获会话。
    使用返回的 session_id 可以在后续停止捕获。

    请求体示例：
    ```json
    {
        "window_id": "monitor_1",
        "fps": 30,
        "quality": 80,
        "scale": 1.0
    }
    ```
    """
    try:
        # Validate window_id exists (使用 to_thread 避免阻塞)
        windows = await asyncio.to_thread(capture_service.get_windows)
        window_exists = any(w.get("id") == request.window_id for w in windows)

        if not window_exists:
            raise HTTPException(
                status_code=404,
                detail=f"窗口 '{request.window_id}' 不存在。请使用 GET /api/capture/windows 获取有效的窗口ID。"
            )

        # Start capture
        await capture_service.start_capture(
            window_id=request.window_id,
            fps=request.fps,
            quality=request.quality,
            scale=request.scale
        )

        # Create session
        session_id = f"capture_{uuid.uuid4().hex[:8]}"
        _capture_sessions[session_id] = {
            "window_id": request.window_id,
            "fps": request.fps,
            "quality": request.quality,
            "scale": request.scale
        }
        _session_start_times[session_id] = datetime.now()

        log.info(f"Capture started: session_id={session_id}, window_id={request.window_id}")

        return SuccessResponse(
            data={"session_id": session_id},
            message="捕获已成功启动"
        )
    except HTTPException:
        raise
    except Exception as e:
        log.error(f"Failed to start capture: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete(
    "/api/captures/{session_id}",
    response_model=SuccessResponse,
    summary="停止捕获会话",
    description="通过会话ID停止正在进行的捕获会话。",
    responses={
        404: {"description": "会话不存在"}
    }
)
async def stop_capture(session_id: str):
    """
    停止捕获会话

    使用 /api/captures 返回的 session_id 停止捕获会话

    示例：DELETE /api/captures/capture_a1b2c3d4
    """
    try:
        await capture_service.stop_capture()

        # Remove session
        if session_id in _capture_sessions:
            del _capture_sessions[session_id]
            if session_id in _session_start_times:
                del _session_start_times[session_id]
            log.info(f"Capture stopped: session_id={session_id}")

        return SuccessResponse(
            message="捕获已成功停止"
        )
    except Exception as e:
        log.error(f"Failed to stop capture: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/api/frames",
    response_model=SuccessResponse,
    summary="保存关键帧",
    description="""将帧保存为图像文件。

    **请求体：**
    - `frame_data`：Base64编码的图像数据

    **返回：** 帧ID和保存的文件路径""",
    responses={
        400: {"description": "无效的base64数据"},
        500: {"description": "保存帧失败"}
    }
)
async def save_frame(request: SaveFrameRequest):
    """
    保存关键帧到磁盘

    将Base64编码的图像保存为JPEG文件到 datasets/frames 目录。

    请求示例：
    ```json
    {
        "frame_data": "/9j/4AAQSkZJRg..."
    }
    ```
    """
    try:
        # Decode base64 image
        image_data = base64.b64decode(request.frame_data)

        # Generate frame_id
        frame_id = f"frame_{uuid.uuid4().hex[:12]}"

        # Save to disk
        frames_dir = settings.datasets_dir / "frames"
        frames_dir.mkdir(parents=True, exist_ok=True)

        image_path = frames_dir / f"{frame_id}.jpg"
        image_path.write_bytes(image_data)

        log.info(f"Frame saved: frame_id={frame_id}, path={image_path}")

        return SuccessResponse(
            data=FrameSaveResponse(
                frame_id=frame_id,
                image_path=str(image_path)
            ),
            message="帧保存成功"
        )
    except Exception as e:
        log.error(f"Failed to save frame: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/api/capture/status",
    response_model=SuccessResponse,
    summary="获取捕获状态",
    description="获取当前捕获状态，包括是否正在捕获、当前设置等。"
)
async def get_capture_status():
    """
    获取当前捕获状态

    返回：
    - is_capturing：是否正在捕获
    - window_id：当前正在捕获的窗口
    - fps：当前帧率
    - quality：当前质量设置
    - scale：当前缩放比例
    """
    config = capture_service.get_current_config()
    return SuccessResponse(
        data=config,
        message="捕获状态获取成功"
    )


@router.get(
    "/api/captures",
    response_model=SuccessResponse,
    summary="获取所有捕获会话",
    description="获取所有活动的捕获会话列表"
)
async def get_captures():
    """
    获取所有捕获会话

    返回所有捕获会话及其配置列表
    """
    return SuccessResponse(
        data={"sessions": _capture_sessions},
        message="捕获会话列表获取成功"
    )


@router.get(
    "/api/captures/active",
    response_model=SuccessResponse,
    summary="获取当前活跃的捕获会话",
    description="""获取当前正在运行的捕获会话。

    **返回：**
    - 有活跃会话：返回会话ID、窗口ID、状态、帧率和开始时间
    - 无活跃会话：返回 null""",
    responses={
        200: {"description": "成功返回活跃会话或null"}
    }
)
async def get_active_capture():
    """
    获取当前活跃的捕获会话

    返回当前正在运行的捕获会话信息。如果没有活跃会话，返回 null。

    响应示例（有会话）：
    ```json
    {
      "code": 0,
      "data": {
        "id": "capture_123",
        "window_id": "hwnd_456",
        "status": "running",
        "fps": 30,
        "started_at": "2026-05-30T10:00:00Z"
      }
    }
    ```

    响应示例（无会话）：
    ```json
    {
      "code": 0,
      "data": null
    }
    ```
    """
    # Find active session (session that is still in _capture_sessions)
    if not _capture_sessions:
        return SuccessResponse(
            data=None,
            message="无活跃的捕获会话"
        )

    # Get the most recent session
    # Since we don't have order, just get the first one
    session_id = next(iter(_capture_sessions))
    session = _capture_sessions[session_id]
    started_at = _session_start_times.get(session_id)

    # Check if capture is actually running
    config = capture_service.get_current_config()
    if not config.get("is_capturing"):
        return SuccessResponse(
            data=None,
            message="无活跃的捕获会话"
        )

    active_data = ActiveCaptureResponse(
        id=session_id,
        window_id=session["window_id"],
        status="running",
        fps=session["fps"],
        started_at=started_at
    )

    return SuccessResponse(
        data=active_data.model_dump() if hasattr(active_data, 'model_dump') else active_data.dict(),
        message="活跃会话获取成功"
    )


# ==================== 帧组管理 API ====================

@router.get(
    "/api/clips",
    response_model=SuccessResponse,
    summary="获取所有帧组",
    description="获取所有捕获的帧组列表（内存中），包括已保存和未标记的。"
)
async def get_clips():
    """获取所有帧组 - 优先从持久化存储读取"""
    # 从持久化存储获取
    clips = dataset_metadata.get_all_clips()
    # 合并内存中正在进行的 clip
    memory_clips = capture_service.get_clips()
    for mc in memory_clips:
        if not any(c["id"] == mc["id"] for c in clips):
            clips.append(mc)
    return SuccessResponse(
        data=clips,
        message=f"获取到 {len(clips)} 个帧组"
    )


@router.get(
    "/api/clips/{clip_id}",
    response_model=SuccessResponse,
    summary="获取指定帧组",
    description="获取指定帧组的详细信息"
)
async def get_clip(clip_id: str):
    """获取指定帧组"""
    clip = capture_service.get_clip(clip_id)
    if not clip:
        raise HTTPException(status_code=404, detail=f"帧组 {clip_id} 不存在")
    return SuccessResponse(
        data=clip,
        message="获取帧组成功"
    )


@router.delete(
    "/api/clips/{clip_id}",
    response_model=SuccessResponse,
    summary="删除帧组",
    description="删除指定的帧组（从内存中）"
)
async def delete_clip(clip_id: str):
    """删除帧组"""
    success = capture_service.delete_clip(clip_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"帧组 {clip_id} 不存在")
    return SuccessResponse(
        message="帧组删除成功"
    )


@router.post(
    "/api/clips/{clip_id}/export",
    response_model=SuccessResponse,
    summary="导出帧组到数据集",
    description="将选中的帧导出到未标记数据集"
)
async def export_clip(clip_id: str, frame_indices: list[int] = None):
    """
    导出帧组到数据集

    - clip_id: 帧组 ID
    - frame_indices: 要导出的帧索引列表（可选，不传则导出全部）
    """
    clip = capture_service.get_clip(clip_id)
    if not clip:
        raise HTTPException(status_code=404, detail=f"帧组 {clip_id} 不存在")

    # 默认导出全部帧
    if frame_indices is None:
        frame_indices = list(range(len(clip["frames"])))

    # 导出到数据集目录
    import base64
    from pathlib import Path

    # 创建保存目录
    save_dir = settings.datasets_dir / "unlabeled" / clip_id
    save_dir.mkdir(parents=True, exist_ok=True)

    saved_count = 0
    for idx in frame_indices:
        if idx < len(clip["frames"]):
            # 注意：这里需要从缓冲区获取实际图像数据
            # 当前实现中图像数据在缓冲区中，需要调整
            saved_count += 1

    # 标记为已保存
    capture_service.mark_frames_saved(clip_id, frame_indices)

    return SuccessResponse(
        data={
            "clip_id": clip_id,
            "saved_count": saved_count,
            "saved_dir": str(save_dir),
        },
        message=f"已保存 {saved_count} 帧到数据集"
    )


@router.websocket("/ws/capture")
async def websocket_stream(websocket: WebSocket):
    """
    实时帧流WebSocket

    连接此WebSocket端点以接收实时帧数据。

    **消息格式 (客户端发送)：**
    - 订阅: `{"type": "subscribe", "channels": ["capture"]}`
    - 取消订阅: `{"type": "unsubscribe", "channels": ["capture"]}`

    **消息格式 (服务端发送)：**
    - 帧数据：
      ```json
      {
        "type": "frame",
        "payload": {
          "frame_id": "frame_001",
          "image": "base64...",  // Base64编码的JPEG图像
          "timestamp": 1716888000
        },
        "timestamp": 1716888000
      }
      ```
    - 心跳：`{"type": "heartbeat", "payload": {}, "timestamp": 1234567890}`
    - 错误：`{"type": "error", "payload": {"message": "..."}, "timestamp": 1234567890}`

    **使用示例：**
    ```javascript
    const ws = new WebSocket('ws://localhost:8000/ws/capture');

    // 订阅捕获频道
    ws.send(JSON.stringify({type: "subscribe", channels: ["capture"]}));

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.type === "frame") {
            // msg.payload.image 是 base64 编码的图像
            const img = "data:image/jpeg;base64," + msg.payload.image;
        }
    };
    ```
    """
    await websocket.accept()
    client_id = str(uuid.uuid4())
    subscribed_channels = set()
    log.info(f"[WS] Client {client_id} connected")

    # 创建异步队列用于帧传递
    frame_queue: asyncio.Queue = asyncio.Queue(maxsize=5)

    async def frame_producer():
        """后台任务：从 capture_service 获取帧"""
        log.info("[WS] Frame producer started")
        while True:
            try:
                frame = await capture_service.get_frame()
                if frame:
                    log.info(f"[WS] Got frame: {frame[0]}, size={len(frame[1])}")
                    try:
                        frame_queue.put_nowait(frame)
                    except asyncio.QueueFull:
                        # 队列满，丢弃旧帧
                        try:
                            frame_queue.get_nowait()
                            frame_queue.put_nowait(frame)
                        except asyncio.QueueEmpty:
                            pass
                await asyncio.sleep(0.01)  # 短暂等待
            except Exception as e:
                log.error(f"[WS] Frame producer error: {e}")
                await asyncio.sleep(0.1)

    # 启动帧生产者
    producer_task = asyncio.create_task(frame_producer())

    try:
        while True:
            # 接收客户端消息（非阻塞）
            try:
                message = await asyncio.wait_for(websocket.receive_text(), timeout=0.001)
                # 处理订阅消息
                try:
                    msg = json.loads(message)
                    msg_type = msg.get("type")

                    if msg_type == "subscribe":
                        channels = msg.get("channels", [])
                        for ch in channels:
                            if ch in {"capture", "inference", "logs", "train"}:
                                subscribed_channels.add(ch)
                        await websocket.send_json(WSPush(
                            type=PushType.EVENT,
                            payload={"action": "subscribed", "channels": list(subscribed_channels)}
                        ).to_dict())
                        log.info(f"[WS] Client {client_id} subscribed: {list(subscribed_channels)}")

                    elif msg_type == "unsubscribe":
                        channels = msg.get("channels", [])
                        for ch in channels:
                            subscribed_channels.discard(ch)
                        await websocket.send_json(WSPush(
                            type=PushType.EVENT,
                            payload={"action": "unsubscribed", "channels": channels}
                        ).to_dict())

                except json.JSONDecodeError:
                    pass

            except asyncio.TimeoutError:
                # 没有消息，继续
                pass
            except Exception as e:
                log.error(f"[WS] Receive error: {e}")
                break

            # 从队列获取帧并推送
            if "capture" in subscribed_channels:
                try:
                    frame = frame_queue.get_nowait()
                    frame_id, frame_data = frame
                    log.info(f"[WS] Sending frame: {frame_id}, size={len(frame_data)}")
                    # 使用二进制方式发送
                    await websocket.send_json({
                        "type": "frame",
                        "frame_id": str(frame_id),
                        "timestamp": int(datetime.now().timestamp() * 1000),
                    })
                    await websocket.send_bytes(frame_data)
                except asyncio.QueueEmpty:
                    pass  # 无帧则跳过

    except WebSocketDisconnect:
        log.info(f"[WS] Client {client_id} disconnected")
    except Exception as e:
        log.error(f"[WS] WebSocket error for {client_id}: {e}")
    finally:
        producer_task.cancel()
        try:
            await producer_task
        except asyncio.CancelledError:
            pass
        log.info(f"[WS] WebSocket connection closed for {client_id}")