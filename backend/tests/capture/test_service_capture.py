"""
CaptureService 单元测试 - 业务逻辑层测试
"""
import pytest


class TestCaptureService:
    """Test CaptureService class"""

    @pytest.fixture
    def capture_service(self):
        """Create a fresh CaptureService instance"""
        from app.services.capture_service import CaptureService
        return CaptureService()

    def test_capture_service_init(self, capture_service):
        """Test CaptureService initialization"""
        assert capture_service is not None
        assert capture_service._is_capturing is False
        assert capture_service._current_window_id is None
        assert capture_service._fps == 30
        assert capture_service._quality == 80
        assert capture_service._scale == 1.0

    def test_get_monitors_returns_list(self, capture_service):
        """Test get_monitors returns a list"""
        monitors = capture_service.get_monitors()
        assert isinstance(monitors, list)
        # Should have at least one monitor
        assert len(monitors) > 0

    def test_get_monitors_has_required_fields(self, capture_service):
        """Test get_monitors returns monitors with required fields"""
        monitors = capture_service.get_monitors()
        if monitors:
            monitor = monitors[0]
            assert "index" in monitor
            assert "width" in monitor
            assert "height" in monitor

    def test_get_windows_returns_list(self, capture_service):
        """Test get_windows returns a list"""
        windows = capture_service.get_windows()
        assert isinstance(windows, list)

    def test_get_windows_has_required_fields(self, capture_service):
        """Test get_windows returns windows with required fields"""
        windows = capture_service.get_windows()
        if windows:
            window = windows[0]
            assert "id" in window
            assert "title" in window

    def test_get_current_config(self, capture_service):
        """Test get_current_config returns correct structure"""
        config = capture_service.get_current_config()

        assert "is_capturing" in config
        assert "window_id" in config
        assert "fps" in config
        assert "quality" in config
        assert "scale" in config

        assert config["is_capturing"] is False
        assert config["window_id"] is None

    @pytest.mark.asyncio
    async def test_start_capture_sets_config(self, capture_service):
        """Test start_capture sets configuration correctly"""
        # Use monitor_1 for testing
        result = await capture_service.start_capture(
            window_id="monitor_1",
            fps=30,
            quality=80,
            scale=1.0
        )

        assert result is True
        assert capture_service._is_capturing is True
        assert capture_service._current_window_id == "monitor_1"
        assert capture_service._fps == 30
        assert capture_service._quality == 80
        assert capture_service._scale == 1.0

        # Cleanup
        await capture_service.stop_capture()

    @pytest.mark.asyncio
    async def test_stop_capture_resets_state(self, capture_service):
        """Test stop_capture resets state"""
        # Start capture first
        await capture_service.start_capture(
            window_id="monitor_1",
            fps=30,
            quality=80,
            scale=1.0
        )

        assert capture_service._is_capturing is True

        # Stop capture
        await capture_service.stop_capture()

        assert capture_service._is_capturing is False

    @pytest.mark.asyncio
    async def test_start_capture_twice_replaces(self, capture_service):
        """Test starting capture twice replaces previous"""
        # Start first capture
        await capture_service.start_capture(
            window_id="monitor_1",
            fps=30,
            quality=80,
            scale=1.0
        )

        first_window_id = capture_service._current_window_id

        # Start second capture
        await capture_service.start_capture(
            window_id="monitor_1",
            fps=60,
            quality=90,
            scale=0.5
        )

        # Should have replaced the first capture
        assert capture_service._current_window_id == "monitor_1"
        assert capture_service._fps == 60
        assert capture_service._quality == 90
        assert capture_service._scale == 0.5

        # Cleanup
        await capture_service.stop_capture()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])