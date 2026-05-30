"""
Capture API 集成测试 - HTTP 接口层测试
"""
import pytest


class TestCaptureAPI:
    """Test Capture API endpoints"""

    @pytest.fixture
    def client(self):
        """Create test client"""
        from fastapi.testclient import TestClient
        from main import app
        return TestClient(app)

    def test_get_windows_endpoint(self, client):
        """Test GET /api/capture/windows"""
        response = client.get("/api/capture/windows")

        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert "message" in data

    def test_get_monitors_endpoint(self, client):
        """Test GET /api/capture/monitors"""
        response = client.get("/api/capture/monitors")

        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        assert "message" in data

    def test_create_capture_invalid_window(self, client):
        """Test POST /api/captures with invalid window_id"""
        response = client.post("/api/captures", json={
            "window_id": "invalid_window_id_12345",
            "fps": 30,
            "quality": 80,
            "scale": 1.0
        })

        assert response.status_code == 404

    @pytest.mark.skip(reason="需要真实窗口，测试会卡住")
    def test_create_capture_valid_window(self, client):
        """Test POST /api/captures with valid window_id"""
        # First get available windows
        windows_response = client.get("/api/capture/windows")
        windows = windows_response.json()["data"]

        if windows:
            valid_window_id = windows[0]["id"]

            response = client.post("/api/captures", json={
                "window_id": valid_window_id,
                "fps": 30,
                "quality": 80,
                "scale": 1.0
            })

            assert response.status_code == 200
            data = response.json()
            assert "data" in data
            assert "session_id" in data["data"]

            # Stop capture
            client.delete(f"/api/captures/{data['data']['session_id']}")

    def test_get_capture_status(self, client):
        """Test GET /api/capture/status"""
        response = client.get("/api/capture/status")

        assert response.status_code == 200
        data = response.json()
        # API 返回格式: { "code": 0, "message": "...", "data": { "is_capturing": ... } }
        assert "data" in data
        assert "is_capturing" in data["data"]

    def test_get_active_capture_no_session(self, client):
        """Test GET /api/captures/active when no capture is running"""
        response = client.get("/api/captures/active")

        assert response.status_code == 200
        data = response.json()
        assert "data" in data
        # No capture running, should return null
        assert data["data"] is None

    @pytest.mark.skip(reason="需要真实窗口，测试会卡住")
    def test_get_active_capture_with_session(self, client):
        """Test GET /api/captures/active when capture is running"""
        # First get available windows
        windows_response = client.get("/api/capture/windows")
        windows = windows_response.json()["data"]

        if not windows:
            pytest.skip("No windows available for capture")

        valid_window_id = windows[0]["id"]

        # Start a capture (with timeout to avoid hanging)
        create_response = client.post("/api/captures", json={
            "window_id": valid_window_id,
            "fps": 30,
            "quality": 80,
            "scale": 1.0
        }, timeout=5)  # 5秒超时

        assert create_response.status_code == 200
        session_id = create_response.json()["data"]["session_id"]

        # Get active capture
        active_response = client.get("/api/captures/active", timeout=5)
        assert active_response.status_code == 200
        active_data = active_response.json()

        assert "data" in active_data
        assert active_data["data"] is not None
        assert "id" in active_data["data"]
        assert "window_id" in active_data["data"]
        assert "status" in active_data["data"]

        # Clean up - stop capture
        client.delete(f"/api/captures/{session_id}", timeout=5)
        assert active_data["data"]["status"] == "running"
        assert active_data["data"]["window_id"] == valid_window_id

        # Stop capture
        client.delete(f"/api/captures/{session_id}")

    @pytest.mark.skip(reason="需要真实窗口，测试会卡住")
    def test_get_active_capture_after_stop(self, client):
        """Test GET /api/captures/active returns null after stopping"""
        # First get available windows
        windows_response = client.get("/api/capture/windows")
        windows = windows_response.json()["data"]

        if not windows:
            pytest.skip("No windows available for capture")

        valid_window_id = windows[0]["id"]

        # Start and immediately stop a capture (with timeout)
        create_response = client.post("/api/captures", json={
            "window_id": valid_window_id,
            "fps": 30,
            "quality": 80,
            "scale": 1.0
        }, timeout=5)
        session_id = create_response.json()["data"]["session_id"]

        # 立即停止捕获
        client.delete(f"/api/captures/{session_id}", timeout=5)

        # Get active capture - should be null
        active_response = client.get("/api/captures/active", timeout=5)
        assert active_response.status_code == 200
        active_data = active_response.json()

        assert active_data["data"] is None


if __name__ == "__main__":
    pytest.main([__file__, "-v"])