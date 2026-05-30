"""Simple test script to diagnose capture issue"""
import httpx
import sys
import time

def test_capture():
    base_url = "http://127.0.0.1:8001"

    with httpx.Client(timeout=httpx.Timeout(10.0)) as client:
        # 1. Get windows
        print("1. Getting windows...")
        try:
            r = client.get(f"{base_url}/api/capture/windows")
            print(f"   Status: {r.status_code}")
            if r.status_code != 200:
                print(f"   Error: {r.text}")
                return

            data = r.json()
            windows = data.get("data", [])
            print(f"   Found {len(windows)} windows")

            if not windows:
                print("   No windows available!")
                return

            window_id = windows[0]["id"]
            print(f"   Using window_id: {window_id}")

        except Exception as e:
            print(f"   Error: {e}")
            return

        # 2. Start capture
        print("\n2. Starting capture...")
        try:
            start_time = time.time()
            r = client.post(
                f"{base_url}/api/captures",
                json={
                    "window_id": window_id,
                    "fps": 1,
                    "quality": 80,
                    "scale": 1.0
                }
            )
            elapsed = time.time() - start_time
            print(f"   Status: {r.status_code}, Time: {elapsed:.2f}s")
            print(f"   Response: {r.text[:200]}")

        except Exception as e:
            print(f"   Error: {e}")

if __name__ == "__main__":
    test_capture()