"""WebSocket 系统状态订阅测试"""
import asyncio
import json
import websockets


async def test_system_status():
    uri = "ws://127.0.0.1:8000/ws"

    print(f"Connecting to {uri}...")

    # 直接连接
    async with websockets.connect(uri) as websocket:
        # 发送订阅消息
        subscribe_msg = {
            "type": "subscribe",
            "channels": ["system"]
        }
        await websocket.send(json.dumps(subscribe_msg))
        print(f"Sent: {subscribe_msg}")

        # 接收消息（最多 5 条）
        for i in range(5):
            try:
                message = await asyncio.wait_for(websocket.recv(), timeout=3)
                data = json.loads(message)
                print(f"\nReceived [{i+1}]:")
                print(json.dumps(data, indent=2, ensure_ascii=False))
            except asyncio.TimeoutError:
                print("Timeout waiting for message")
                break

        # 取消订阅
        unsubscribe_msg = {
            "type": "unsubscribe",
            "channels": ["system"]
        }
        await websocket.send(json.dumps(unsubscribe_msg))
        print(f"\nSent: {unsubscribe_msg}")


if __name__ == "__main__":
    asyncio.run(test_system_status())