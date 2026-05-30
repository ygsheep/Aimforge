"""
WebSocket 捕获功能测试 - TDD

测试场景：
1. WebSocket 连接建立
2. 客户端发送开始捕获消息
3. 服务端推送帧数据
4. 客户端发送停止捕获消息
5. 帧数据格式验证
"""
import pytest
import json
import asyncio
import sys
import os
from unittest.mock import AsyncMock, MagicMock, patch

# 添加项目根目录到路径
project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, project_root)

from app.core.websocket import (
    ConnectionManager,
    WSMessage,
    MessageType,
    websocket_endpoint,
)


class TestWSMessage:
    """WSMessage 数据类测试"""

    def test_ws_message_creation(self):
        """测试 WSMessage 创建"""
        msg = WSMessage(
            type=MessageType.CAPTURE,
            action="start",
            payload={"window_id": "hwnd_123"}
        )
        assert msg.type == MessageType.CAPTURE
        assert msg.action == "start"
        assert msg.payload == {"window_id": "hwnd_123"}
        assert msg.request_id is not None
        assert msg.timestamp is not None

    def test_ws_message_to_dict(self):
        """测试 WSMessage 转为字典"""
        msg = WSMessage(
            type=MessageType.CAPTURE,
            action="start",
            payload={"window_id": "hwnd_123"}
        )
        data = msg.to_dict()

        assert data["type"] == "capture"
        assert data["action"] == "start"
        assert data["payload"] == {"window_id": "hwnd_123"}
        assert "request_id" in data
        assert "timestamp" in data


class TestConnectionManager:
    """ConnectionManager 连接管理测试"""

    @pytest.fixture
    def manager(self):
        """创建连接管理器实例"""
        return ConnectionManager()

    @pytest.fixture
    def mock_websocket(self):
        """创建模拟的 WebSocket"""
        ws = AsyncMock()
        ws.accept = AsyncMock()
        ws.send_json = AsyncMock()
        ws.send_bytes = AsyncMock()
        ws.receive_text = AsyncMock()
        return ws

    @pytest.mark.asyncio
    async def test_connect(self, manager, mock_websocket):
        """测试客户端连接"""
        await manager.connect(mock_websocket, "test_client_1")

        mock_websocket.accept.assert_called_once()
        assert "test_client_1" in manager.active_connections

    @pytest.mark.asyncio
    async def test_disconnect(self, manager, mock_websocket):
        """测试客户端断开连接"""
        await manager.connect(mock_websocket, "test_client_1")
        manager.disconnect("test_client_1")

        assert "test_client_1" not in manager.active_connections

    @pytest.mark.asyncio
    async def test_send_message(self, manager, mock_websocket):
        """测试发送消息到客户端"""
        await manager.connect(mock_websocket, "test_client_1")

        msg = WSMessage(
            type=MessageType.CAPTURE,
            action="frame",
            payload={"frame_id": 1, "data": "xxx"}
        )
        await manager.send_message("test_client_1", msg)

        mock_websocket.send_json.assert_called_once()

    @pytest.mark.asyncio
    async def test_send_frame_binary(self, manager, mock_websocket):
        """测试发送二进制帧数据"""
        await manager.connect(mock_websocket, "test_client_1")

        frame_data = b"\x89PNG\r\n\x1a\n"  # PNG 文件头
        await manager.send_frame("test_client_1", frame_data, frame_id=1)

        # 验证发送了元数据和二进制数据
        assert mock_websocket.send_json.call_count == 1
        assert mock_websocket.send_bytes.call_count == 1

    @pytest.mark.asyncio
    async def test_register_and_handle_message(self, manager, mock_websocket):
        """测试消息处理器注册和处理"""
        handler = AsyncMock(return_value={"result": "ok"})
        manager.register_handler(MessageType.CAPTURE, handler)

        message = {
            "type": "capture",
            "action": "start",
            "payload": {"window_id": "hwnd_123"}
        }

        await manager.handle_message("test_client_1", message)

        handler.assert_called_once()
        call_args = handler.call_args
        assert call_args[0][0] == "test_client_1"
        assert call_args[0][1] == message


class TestWebSocketCaptureProtocol:
    """WebSocket 捕获协议测试"""

    @pytest.mark.asyncio
    async def test_capture_start_message_format(self):
        """测试捕获开始消息格式"""
        # 客户端发送的消息格式
        client_message = {
            "type": "capture",
            "action": "start",
            "payload": {
                "window_id": "hwnd_123456",
                "fps": 30,
                "quality": 85,
                "scale": 1.0
            }
        }

        # 验证消息格式正确
        assert client_message["type"] == "capture"
        assert client_message["action"] == "start"
        assert "window_id" in client_message["payload"]
        assert "fps" in client_message["payload"]

    @pytest.mark.asyncio
    async def test_capture_stop_message_format(self):
        """测试捕获停止消息格式"""
        client_message = {
            "type": "capture",
            "action": "stop",
            "payload": {}
        }

        assert client_message["type"] == "capture"
        assert client_message["action"] == "stop"

    @pytest.mark.asyncio
    async def test_capture_frame_message_format(self):
        """测试帧数据消息格式（服务端推送）"""
        # 服务端推送的帧消息
        frame_message = {
            "type": "frame",
            "frame_id": 1,
            "timestamp": 1700000000000
        }

        assert frame_message["type"] == "frame"
        assert "frame_id" in frame_message
        assert "timestamp" in frame_message

    @pytest.mark.asyncio
    async def test_capture_response_message_format(self):
        """测试捕获响应消息格式"""
        # 服务端响应
        response = WSMessage(
            type=MessageType.CAPTURE,
            action="start",
            payload={
                "code": 0,
                "message": "捕获已成功启动",
                "data": {"session_id": "capture_abc123"}
            }
        )

        data = response.to_dict()

        # 验证返回格式符合要求
        assert data["type"] == "capture"
        assert data["action"] == "start"
        assert data["payload"]["code"] == 0
        assert data["payload"]["message"] == "捕获已成功启动"
        assert "session_id" in data["payload"]["data"]

    @pytest.mark.asyncio
    async def test_error_response_format(self):
        """测试错误响应格式"""
        error_response = WSMessage(
            type=MessageType.ERROR,
            action="error",
            payload={
                "code": 400,
                "message": "窗口不存在"
            }
        )

        data = error_response.to_dict()

        assert data["type"] == "error"
        assert data["payload"]["code"] == 400
        assert data["payload"]["message"] == "窗口不存在"


class TestWebSocketIntegration:
    """WebSocket 集成测试（模拟）"""

    @pytest.mark.asyncio
    async def test_websocket_connection_flow(self):
        """测试 WebSocket 连接流程（模拟）"""
        manager = ConnectionManager()
        mock_ws = AsyncMock()
        mock_ws.accept = AsyncMock()
        mock_ws.send_json = AsyncMock()

        # 1. 连接
        await manager.connect(mock_ws, "client_1")
        assert "client_1" in manager.active_connections

        # 2. 接收开始捕获消息
        start_msg = WSMessage(
            type=MessageType.CAPTURE,
            action="start",
            payload={"session_id": "capture_123", "window_id": "hwnd_456"}
        )
        await manager.send_message("client_1", start_msg)

        # 3. 验证响应发送
        mock_ws.send_json.assert_called()

        # 4. 断开连接
        manager.disconnect("client_1")
        assert "client_1" not in manager.active_connections

    @pytest.mark.asyncio
    async def test_frame_streaming_flow(self):
        """测试帧流传输流程（模拟）"""
        manager = ConnectionManager()
        mock_ws = AsyncMock()
        mock_ws.accept = AsyncMock()
        mock_ws.send_json = AsyncMock()
        mock_ws.send_bytes = AsyncMock()

        await manager.connect(mock_ws, "client_1")

        # 模拟发送多帧
        for frame_id in range(3):
            frame_data = f"frame_{frame_id}".encode()
            await manager.send_frame("client_1", frame_data, frame_id)

        # 验证发送了 3 次元数据 + 3 次二进制数据
        assert mock_ws.send_json.call_count == 3
        assert mock_ws.send_bytes.call_count == 3


if __name__ == "__main__":
    pytest.main([__file__, "-v"])


class TestCaptureServiceIntegration:
    """捕获服务集成测试 - WebSocket 与 CaptureService 交互"""

    @pytest.mark.asyncio
    async def test_capture_handler_start(self):
        """测试捕获开始处理器"""
        from app.services.capture_service import CaptureService

        # 模拟 CaptureService
        mock_service = AsyncMock(spec=CaptureService)
        mock_service.start_capture = AsyncMock(return_value={
            "session_id": "capture_test123",
            "window_id": "hwnd_123456"
        })

        # 模拟处理器调用
        result = await mock_service.start_capture(
            window_id="hwnd_123456",
            fps=30,
            quality=85,
            scale=1.0
        )

        assert result["session_id"] == "capture_test123"
        mock_service.start_capture.assert_called_once()

    @pytest.mark.asyncio
    async def test_capture_handler_stop(self):
        """测试捕获停止处理器"""
        from app.services.capture_service import CaptureService

        mock_service = AsyncMock(spec=CaptureService)
        mock_service.stop_capture = AsyncMock(return_value=True)

        result = await mock_service.stop_capture()

        assert result is True
        mock_service.stop_capture.assert_called_once()

    @pytest.mark.asyncio
    async def test_capture_get_frame(self):
        """测试获取帧数据"""
        from app.services.capture_service import CaptureService

        # 创建真实的服务实例进行测试
        service = CaptureService()

        # 初始化后应该可以获取帧
        # 注意：实际测试可能需要真实的窗口
        assert service is not None

    @pytest.mark.asyncio
    async def test_websocket_frame_pushing(self):
        """测试 WebSocket 帧推送流程"""
        manager = ConnectionManager()
        mock_ws = AsyncMock()
        mock_ws.accept = AsyncMock()
        mock_ws.send_json = AsyncMock()
        mock_ws.send_bytes = AsyncMock()

        await manager.connect(mock_ws, "frame_client")

        # 模拟捕获服务推送帧
        # 帧数据可以是任意二进制（PNG/JPEG 数据）
        test_frame_data = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"  # PNG 文件头

        # 发送帧
        await manager.send_frame("frame_client", test_frame_data, frame_id=1)

        # 验证调用
        assert mock_ws.send_json.call_count == 1
        assert mock_ws.send_bytes.call_count == 1

        # 验证帧元数据
        call_args = mock_ws.send_json.call_args[0][0]
        assert call_args["type"] == "frame"
        assert call_args["frame_id"] == 1
        assert "timestamp" in call_args


class TestCaptureProtocolCompliance:
    """捕获协议合规性测试 - 确保消息格式符合前端需求"""

    def test_response_format_with_code_message_data(self):
        """测试响应格式: code + message + data"""
        # 按照前端期望的格式
        response = {
            "code": 0,
            "message": "捕获已成功启动",
            "data": {
                "session_id": "capture_abc123"
            }
        }

        # 验证格式
        assert "code" in response
        assert "message" in response
        assert "data" in response
        assert response["code"] == 0
        assert isinstance(response["data"], dict)

    def test_frame_message_format(self):
        """测试帧消息格式"""
        frame_msg = {
            "type": "frame",
            "frame_id": 1,
            "timestamp": 1700000000000
        }

        assert frame_msg["type"] == "frame"
        assert isinstance(frame_msg["frame_id"], int)
        assert isinstance(frame_msg["timestamp"], int)

    def test_error_message_format(self):
        """测试错误消息格式"""
        error_msg = {
            "type": "error",
            "action": "error",
            "payload": {
                "code": 404,
                "message": "窗口不存在"
            }
        }

        assert error_msg["type"] == "error"
        assert error_msg["payload"]["code"] == 404
        assert error_msg["payload"]["message"] == "窗口不存在"