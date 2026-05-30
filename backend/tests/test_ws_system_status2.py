"""WebSocket 系统状态订阅测试 - 使用 websocket-client 库"""
import json
import threading
import time

try:
    import websocket
except ImportError:
    print("Installing websocket-client...")
    import subprocess
    subprocess.run(["pip", "install", "websocket-client"], check=True)
    import websocket


def on_message(ws, message):
    print(f"\nReceived: {message}")


def on_error(ws, error):
    print(f"Error: {error}")


def on_close(ws, close_status_code, close_msg):
    print("Connection closed")


def on_open(ws):
    print("Connected!")

    # 设置 Origin header
    ws.sock.settimeout(5)

    # 发送订阅消息
    subscribe_msg = {
        "type": "subscribe",
        "channels": ["system"]
    }
    ws.send(json.dumps(subscribe_msg))
    print(f"Sent: {subscribe_msg}")

    # 定时发送测试
    def run():
        for i in range(5):
            time.sleep(2)
            print(f"\nWaiting for messages... ({i+1}/5)")

        # 取消订阅
        unsubscribe_msg = {
            "type": "unsubscribe",
            "channels": ["system"]
        }
        ws.send(json.dumps(unsubscribe_msg))
        print(f"Sent: {unsubscribe_msg}")

        # 等待一下然后关闭
        time.sleep(1)
        ws.close()

    thread = threading.Thread(target=run)
    thread.daemon = True
    thread.start()


if __name__ == "__main__":
    ws_url = "ws://127.0.0.1:8000/ws"
    print(f"Connecting to {ws_url}...")

    # 不设置 Origin header，让服务器自动处理
    ws = websocket.WebSocketApp(
        ws_url,
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close,
    )

    ws.run_forever()