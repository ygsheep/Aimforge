# Capture Module Tests - TDD Red Phase
# These tests define the expected behavior

import pytest
import numpy as np
from pathlib import Path


class TestCaptureModule:
    """Test capture module interface"""

    def test_import_module(self):
        """Test that capture module can be imported"""
        from aimforge_capture import Capture
        assert Capture is not None

    def test_module_version(self):
        """Test module has version info"""
        from aimforge_capture import __version__
        assert __version__ is not None
        assert isinstance(__version__, str)


class TestWindowList:
    """Test window enumeration"""

    def test_get_monitors(self):
        """Test getting list of monitors/displays"""
        from aimforge_capture import Capture
        cap = Capture()
        monitors = cap.get_monitors()

        assert isinstance(monitors, list)
        assert len(monitors) > 0

        # Each monitor should have required fields
        for monitor in monitors:
            assert "id" in monitor
            assert "name" in monitor
            assert "width" in monitor
            assert "height" in monitor
            assert "x" in monitor
            assert "y" in monitor
            assert monitor["width"] > 0
            assert monitor["height"] > 0

    def test_get_windows(self):
        """Test getting list of windows"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows()

        assert isinstance(windows, list)

        # Each window should have required fields
        for window in windows:
            assert "hwnd" in window
            assert "title" in window
            assert "process_name" in window
            assert "is_visible" in window
            assert isinstance(window["hwnd"], int)
            assert window["hwnd"] > 0

    def test_get_windows_filter_options(self):
        """Test window filtering options"""
        from aimforge_capture import Capture
        cap = Capture()

        # Get only visible windows
        visible_windows = cap.get_windows(visible_only=True)
        assert all(w["is_visible"] for w in visible_windows)

        # Get windows from specific process
        # (This might be empty in test env, but should not error)
        explorer_windows = cap.get_windows(process_name="explorer.exe")

    def test_get_game_windows(self):
        """Test getting game windows (DirectX/OpenGL)"""
        from aimforge_capture import Capture
        cap = Capture()
        game_windows = cap.get_game_windows()

        # Should return a list (may be empty if no game running)
        assert isinstance(game_windows, list)

        for window in game_windows:
            assert "hwnd" in window
            assert "title" in window
            assert window.get("is_game", False) == True


class TestScreenshot:
    """Test screenshot functionality"""

    def test_screenshot_monitor(self):
        """Test taking screenshot of a monitor"""
        from aimforge_capture import Capture
        cap = Capture()
        monitors = cap.get_monitors()

        if not monitors:
            pytest.skip("No monitors available")

        # Capture first monitor
        monitor_id = monitors[0]["id"]
        frame = cap.screenshot_monitor(monitor_id)

        assert frame is not None
        assert isinstance(frame, np.ndarray)
        assert len(frame.shape) == 3  # H, W, C
        assert frame.shape[2] == 4  # RGBA
        assert frame.shape[0] > 0
        assert frame.shape[1] > 0

    def test_screenshot_monitor_as_bytes(self):
        """Test screenshot returns correct format"""
        from aimforge_capture import Capture
        cap = Capture()
        monitors = cap.get_monitors()

        if not monitors:
            pytest.skip("No monitors available")

        # Test JPEG format
        jpeg_data = cap.screenshot_monitor(monitors[0]["id"], format="jpeg")
        assert isinstance(jpeg_data, bytes)
        assert jpeg_data[:2] == b'\xff\xd8'  # JPEG magic

        # Test PNG format
        png_data = cap.screenshot_monitor(monitors[0]["id"], format="png")
        assert isinstance(png_data, bytes)
        assert png_data[:8] == b'\x89PNG\r\n\x1a\n'  # PNG magic

    def test_screenshot_window(self):
        """Test taking screenshot of a window"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        # Capture first window
        hwnd = windows[0]["hwnd"]
        frame = cap.screenshot_window(hwnd)

        assert frame is not None
        assert isinstance(frame, np.ndarray)
        assert len(frame.shape) == 3

    def test_screenshot_invalid_hwnd(self):
        """Test screenshot with invalid hwnd returns None"""
        from aimforge_capture import Capture
        cap = Capture()

        # Invalid hwnd should return None or raise specific exception
        result = cap.screenshot_window(0)  # 0 is invalid
        assert result is None


class TestWindowCapture:
    """Test continuous window capture (recording)"""

    def test_start_capture(self):
        """Test starting window capture"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]

        # Start capture
        success = cap.start_capture(hwnd, fps=30)
        assert success == True
        assert cap.is_capturing() == True

        # Cleanup
        cap.stop_capture()

    def test_start_capture_invalid_hwnd(self):
        """Test starting capture with invalid hwnd"""
        from aimforge_capture import Capture
        cap = Capture()

        success = cap.start_capture(0, fps=30)
        assert success == False

    def test_capture_fps_options(self):
        """Test different FPS options"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]

        for fps in [1, 15, 30, 60]:
            cap.start_capture(hwnd, fps=fps)
            assert cap.is_capturing() == True
            cap.stop_capture()

    def test_get_frame(self):
        """Test getting frame from capture"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]
        cap.start_capture(hwnd, fps=30)

        # Get a few frames
        for _ in range(5):
            frame = cap.get_frame(timeout_ms=1000)
            if frame is not None:
                assert isinstance(frame, np.ndarray)
                assert len(frame.shape) == 3
                assert frame.shape[2] == 4  # RGBA

        cap.stop_capture()

    def test_capture_region(self):
        """Test capturing specific region"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]

        # Capture only center region
        region = {"x": 100, "y": 100, "width": 200, "height": 200}
        cap.start_capture(hwnd, fps=30, region=region)

        frame = cap.get_frame(timeout_ms=1000)
        if frame is not None:
            # Should respect region size
            assert frame.shape[1] == 200
            assert frame.shape[0] == 200

        cap.stop_capture()

    def test_stop_capture(self):
        """Test stopping capture"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]
        cap.start_capture(hwnd, fps=30)
        assert cap.is_capturing() == True

        cap.stop_capture()
        assert cap.is_capturing() == False

    def test_double_stop(self):
        """Test stopping already stopped capture is safe"""
        from aimforge_capture import Capture
        cap = Capture()

        # Should not raise
        cap.stop_capture()
        cap.stop_capture()


class TestCapturePerformance:
    """Test capture performance"""

    def test_capture_latency(self):
        """Test capture latency is acceptable"""
        import time
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        hwnd = windows[0]["hwnd"]
        cap.start_capture(hwnd, fps=60)

        latencies = []
        for _ in range(10):
            start = time.perf_counter()
            frame = cap.get_frame(timeout_ms=100)
            if frame is not None:
                latency = (time.perf_counter() - start) * 1000
                latencies.append(latency)

        cap.stop_capture()

        if latencies:
            avg_latency = sum(latencies) / len(latencies)
            # Should be under 50ms for reasonable performance
            assert avg_latency < 50, f"Average latency {avg_latency:.1f}ms too high"


class TestCaptureFormats:
    """Test different capture formats"""

    def test_rgba_format(self):
        """Test RGBA format output"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        cap.start_capture(windows[0]["hwnd"], fps=30)
        frame = cap.get_frame(timeout_ms=1000)

        if frame is not None:
            assert frame.shape[2] == 4  # RGBA

        cap.stop_capture()

    def test_bgra_format(self):
        """Test BGRA format output"""
        from aimforge_capture import Capture
        cap = Capture()
        windows = cap.get_windows(visible_only=True)

        if not windows:
            pytest.skip("No visible windows")

        cap.start_capture(windows[0]["hwnd"], fps=30, format="BGRA")
        frame = cap.get_frame(timeout_ms=1000)

        if frame is not None:
            assert frame.shape[2] == 4  # BGRA

        cap.stop_capture()