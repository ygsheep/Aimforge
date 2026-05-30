import asyncio
import json
import base64
from typing import Dict, Optional, Any, Callable, Set
from dataclasses import dataclass, field
from datetime import datetime
import uuid
from enum import Enum

from fastapi import WebSocket, WebSocketDisconnect
from loguru import logger

from app.core.config import settings
from app.services.system_monitor import system_monitor


class MessageType(str, Enum):
    """WebSocket 客户端消息类型"""
    CAPTURE = "capture"
    INFERENCE = "inference"
    LLM = "llm"
    SUBSCRIBE = "subscribe"
    EVENT = "event"


class PushType(str, Enum):
    """WebSocket 服务端推送类型"""
    FRAME = "frame"
    DETECTION = "detection"
    LOG = "log"
    ERROR = "error"
    TRAIN_PROGRESS = "train_progress"
    HEARTBEAT = "heartbeat"
    EVENT = "event"  # 订阅/退订事件
    SYSTEM_STATUS = "system_status"


# 可订阅的频道
AVAILABLE_CHANNELS = {"capture", "inference", "logs", "train", "system"}


@dataclass
class WSRequest:
    """客户端请求消息结构"""
    type: str
    action: str
    payload: Any
    requestId: str = field(default_factory=lambda: str(uuid.uuid4()))

    @classmethod
    def from_dict(cls, data: dict) -> "WSRequest":
        return cls(
            type=data.get("type", ""),
            action=data.get("action", ""),
            payload=data.get("payload"),
            requestId=data.get("requestId", str(uuid.uuid4())),
        )


@dataclass
class WSPush:
    """服务端推送消息结构"""
    type: PushType
    payload: Any
    timestamp: int = field(default_factory=lambda: int(datetime.now().timestamp() * 1000))

    def to_dict(self) -> dict:
        return {
            "type": self.type.value,
            "payload": self.payload,
            "timestamp": self.timestamp,
        }


@dataclass
class WSMessage:
    """通用 WebSocket 消息结构（兼容旧版）"""
    type: str
    action: str
    payload: Any
    request_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: int = field(default_factory=lambda: int(datetime.now().timestamp() * 1000))

    def to_dict(self) -> dict:
        return {
            "type": self.type,
            "action": self.action,
            "payload": self.payload,
            "requestId": self.request_id,  # 改为 requestId 符合规格
            "timestamp": self.timestamp,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "WSMessage":
        return cls(
            type=data.get("type", ""),
            action=data.get("action", ""),
            payload=data.get("payload"),
            request_id=data.get("requestId", data.get("request_id", str(uuid.uuid4()))),
            timestamp=data.get("timestamp", int(datetime.now().timestamp() * 1000)),
        )


class ConnectionManager:
    """Manages WebSocket connections and subscriptions"""

    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.connection_tasks: Dict[str, asyncio.Task] = {}
        self.message_handlers: Dict[str, Callable] = {}
        # 订阅频道: {client_id: {channel1, channel2, ...}}
        self.subscriptions: Dict[str, Set[str]] = {}
        # 频道观察者: {channel: {client_id1, client_id2, ...}}
        self.channel_subscribers: Dict[str, Set[str]] = {ch: set() for ch in AVAILABLE_CHANNELS}

    async def connect(self, websocket: WebSocket, client_id: str):
        """Accept and register a new connection"""
        await websocket.accept()
        self.active_connections[client_id] = websocket
        self.subscriptions[client_id] = set()  # 初始化空订阅
        logger.info(f"Client {client_id} connected. Total connections: {len(self.active_connections)}")

    def disconnect(self, client_id: str):
        """Remove a connection and clean up subscriptions"""
        if client_id in self.active_connections:
            del self.active_connections[client_id]
            # 清理订阅
            if client_id in self.subscriptions:
                for channel in self.subscriptions[client_id]:
                    self.channel_subscribers.get(channel, set()).discard(client_id)
                del self.subscriptions[client_id]
            # 取消关联的任务
            if client_id in self.connection_tasks:
                self.connection_tasks[client_id].cancel()
                del self.connection_tasks[client_id]
            logger.info(f"Client {client_id} disconnected. Total connections: {len(self.active_connections)}")

    def subscribe(self, client_id: str, channels: list[str]) -> set[str]:
        """订阅频道"""
        if client_id not in self.subscriptions:
            self.subscriptions[client_id] = set()

        subscribed = set()
        for channel in channels:
            if channel in AVAILABLE_CHANNELS:
                self.subscriptions[client_id].add(channel)
                self.channel_subscribers[channel].add(client_id)
                subscribed.add(channel)
            else:
                logger.warning(f"Invalid channel: {channel}")

        logger.info(f"Client {client_id} subscribed to: {subscribed}")
        return subscribed

    def unsubscribe(self, client_id: str, channels: list[str]) -> set[str]:
        """取消订阅频道"""
        if client_id not in self.subscriptions:
            return set()

        unsubscribed = set()
        for channel in channels:
            self.subscriptions[client_id].discard(channel)
            self.channel_subscribers.get(channel, set()).discard(client_id)
            unsubscribed.add(channel)

        logger.info(f"Client {client_id} unsubscribed from: {unsubscribed}")
        return unsubscribed

    def is_subscribed(self, client_id: str, channel: str) -> bool:
        """检查客户端是否订阅了指定频道"""
        return channel in self.subscriptions.get(client_id, set())

    def get_channel_subscribers(self, channel: str) -> Set[str]:
        """获取指定频道的所有订阅者"""
        return self.channel_subscribers.get(channel, set())

    async def send_to_channel(self, channel: str, message: WSPush):
        """向订阅了指定频道的所有客户端推送消息"""
        for client_id in list(self.channel_subscribers.get(channel, set())):
            if client_id in self.active_connections:
                try:
                    await self.active_connections[client_id].send_json(message.to_dict())
                except Exception as e:
                    logger.error(f"Error sending to {client_id}: {e}")
                    self.disconnect(client_id)

    async def send_message(self, client_id: str, message: WSMessage):
        """Send a message to a specific client"""
        if client_id in self.active_connections:
            try:
                await self.active_connections[client_id].send_json(message.to_dict())
            except Exception as e:
                logger.error(f"Error sending message to {client_id}: {e}")
                self.disconnect(client_id)

    async def send_push(self, client_id: str, push: WSPush):
        """Send a push message to a specific client"""
        if client_id in self.active_connections:
            try:
                await self.active_connections[client_id].send_json(push.to_dict())
            except Exception as e:
                logger.error(f"Error sending push to {client_id}: {e}")
                self.disconnect(client_id)

    async def broadcast(self, message: WSMessage):
        """Broadcast a message to all connected clients"""
        for client_id in list(self.active_connections.keys()):
            await self.send_message(client_id, message)

    async def broadcast_push(self, push: WSPush):
        """Broadcast a push message to all connected clients"""
        for client_id in list(self.active_connections.keys()):
            await self.send_push(client_id, push)

    async def send_frame_base64(self, client_id: str, frame_data: bytes, frame_id: str):
        """Send a frame as base64 to client"""
        if client_id in self.active_connections:
            try:
                ws = self.active_connections[client_id]
                # 将图片转为 base64
                frame_b64 = base64.b64encode(frame_data).decode("utf-8")
                push = WSPush(
                    type=PushType.FRAME,
                    payload={
                        "frame_id": frame_id,
                        "image": frame_b64,
                        "timestamp": int(datetime.now().timestamp() * 1000),
                    },
                )
                await ws.send_json(push.to_dict())
            except Exception as e:
                logger.error(f"Error sending frame to {client_id}: {e}")

    async def send_frame(self, client_id: str, frame_data: bytes, frame_id: int):
        """Send a frame binary to client (兼容旧版)"""
        if client_id in self.active_connections:
            try:
                ws = self.active_connections[client_id]
                # Send metadata first
                await ws.send_json({
                    "type": "frame",
                    "frame_id": frame_id,
                    "timestamp": int(datetime.now().timestamp() * 1000),
                })
                # Then send binary frame
                await ws.send_bytes(frame_data)
            except Exception as e:
                logger.error(f"Error sending frame to {client_id}: {e}")

    def register_handler(self, message_type: MessageType, handler: Callable):
        """Register a message handler"""
        self.message_handlers[message_type.value] = handler

    async def handle_message(self, client_id: str, message: dict):
        """Handle incoming message"""
        msg_type = message.get("type")

        # 处理订阅消息
        if msg_type == "subscribe":
            channels = message.get("channels", [])
            logger.info(f"收到订阅请求: {channels}")
            subscribed = self.subscribe(client_id, channels)
            logger.info(f"订阅成功: {subscribed}")
            # 发送订阅确认
            await self.send_push(client_id, WSPush(
                type=PushType.EVENT,
                payload={
                    "action": "subscribed",
                    "channels": list(subscribed),
                },
            ))
            return

        # 处理取消订阅
        if msg_type == "unsubscribe":
            channels = message.get("channels", [])
            self.unsubscribe(client_id, channels)
            await self.send_push(client_id, WSPush(
                type=PushType.EVENT,
                payload={
                    "action": "unsubscribed",
                    "channels": channels,
                },
            ))
            return

        # 处理其他消息
        if msg_type in self.message_handlers:
            try:
                await self.message_handlers[msg_type](client_id, message)
            except Exception as e:
                logger.error(f"Error handling message from {client_id}: {e}")
                await self.send_push(client_id, WSPush(
                    type=PushType.ERROR,
                    payload={"message": str(e)},
                ))


# Global connection manager instance
manager = ConnectionManager()


async def websocket_endpoint(websocket: WebSocket, client_id: Optional[str] = None):
    """WebSocket endpoint handler"""
    if not client_id:
        client_id = str(uuid.uuid4())

    await manager.connect(websocket, client_id)

    # 系统状态推送任务（仅在订阅后启动）
    system_status_task = None

    try:
        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)

                # 处理订阅消息，启动/停止系统状态推送
                if message.get("type") == "subscribe":
                    await manager.handle_message(client_id, message)
                    # 如果订阅了 system，启动推送任务
                    channels = message.get("channels", [])
                    if "system" in channels and system_status_task is None:
                        logger.info(f"Client {client_id} subscribed to system, starting push task")
                        system_status_task = asyncio.create_task(_push_system_status(websocket, client_id))
                elif message.get("type") == "unsubscribe":
                    await manager.handle_message(client_id, message)
                    # 如果取消订阅 system，停止推送任务
                    channels = message.get("channels", [])
                    if "system" in channels and system_status_task is not None:
                        system_status_task.cancel()
                        system_status_task = None
                else:
                    await manager.handle_message(client_id, message)
            except json.JSONDecodeError:
                logger.warning(f"Invalid JSON from {client_id}: {data[:100]}")
            except Exception as e:
                logger.error(f"Error processing message: {e}")

    except WebSocketDisconnect:
        if system_status_task:
            system_status_task.cancel()
        manager.disconnect(client_id)
    except Exception as e:
        if system_status_task:
            system_status_task.cancel()
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(client_id)


async def _push_system_status(websocket: WebSocket, client_id: str):
    """定时推送系统状态给客户端"""
    import app.services.system_monitor as sm
    monitor = sm.system_monitor

    logger.info(f"System status push task started for client {client_id}")
    try:
        while True:
            status = monitor.get_status()
            push = WSPush(
                type=PushType.SYSTEM_STATUS,
                payload={
                    "fps": status.fps,
                    "gpu_usage": status.gpu_usage,
                    "gpu_memory_used": status.gpu_memory_used,
                    "gpu_memory_total": status.gpu_memory_total,
                    "model": status.model,
                    "capture_status": status.capture_status,
                },
            )
            try:
                await websocket.send_json(push.to_dict())
                logger.debug(f"Pushed system status to {client_id}: fps={status.fps:.1f}")
            except Exception as e:
                logger.error(f"Failed to send system status to {client_id}: {e}")
                break
            await asyncio.sleep(1)  # 1 秒推送一次
    except asyncio.CancelledError:
        logger.info(f"System status push task cancelled for client {client_id}")
    except Exception as e:
        logger.error(f"System status push error: {e}")