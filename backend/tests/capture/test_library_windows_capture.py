"""
windows_capture 库功能测试 - 验证业务所需功能
"""
import pytest
import time
import os
import tempfile


class TestWindowsCaptureMonitorCapture:
    """测试显示器捕获功能"""

    def test_create_capture_with_monitor_index(self):
        """测试使用 monitor_index 创建捕获"""
        import windows_capture

        capture = windows_capture.WindowsCapture(
            cursor_capture=False,
            draw_border=False,
            monitor_index=1,
            minimum_update_interval=1000
        )
        assert capture is not None

    def test_monitor_capture_can_get_frame(self):
        """测试显示器捕获是否能获取帧"""
        import windows_capture
        import numpy as np

        frames_received = []

        capture = windows_capture.WindowsCapture(
            cursor_capture=False,
            draw_border=False,
            monitor_index=1,
            minimum_update_interval=100  # 100ms 间隔，快速测试
        )

        @capture.event
        def on_frame_arrived(frame, capture_ctrl):
            # 验证 frame 有 frame_buffer 属性
            assert hasattr(frame, 'frame_buffer')
            # 验证 frame_buffer 是 numpy 数组
            assert isinstance(frame.frame_buffer, np.ndarray)
            frames_received.append(True)

            # 收到一帧后立即停止
            if len(frames_received) >= 1:
                capture_ctrl.stop()

        @capture.event
        def on_closed():
            pass

        # 启动捕获
        capture.start()

        # 等待帧，最多 5 秒
        timeout = 5
        start = time.time()
        while len(frames_received) == 0 and time.time() - start < timeout:
            time.sleep(0.1)

        # 验证收到帧
        assert len(frames_received) > 0, f"未收到任何帧 (等待 {timeout}s)"


class TestWindowsCaptureWindowCapture:
    """测试窗口捕获功能"""

    def test_create_capture_with_window_name(self):
        """测试使用 window_name 创建捕获对象"""
        import windows_capture

        capture = windows_capture.WindowsCapture(
            cursor_capture=False,
            draw_border=False,
            window_name="Notepad",
            minimum_update_interval=1000
        )
        assert capture is not None


class TestWindowsCaptureConfig:
    """测试捕获配置选项"""

    def test_cursor_capture_option(self):
        """测试光标捕获选项"""
        import windows_capture

        capture1 = windows_capture.WindowsCapture(
            cursor_capture=True,
            monitor_index=1,
            minimum_update_interval=1000
        )
        assert capture1 is not None

        capture2 = windows_capture.WindowsCapture(
            cursor_capture=False,
            monitor_index=1,
            minimum_update_interval=1000
        )
        assert capture2 is not None

    def test_draw_border_option(self):
        """测试绘制边框选项"""
        import windows_capture

        capture = windows_capture.WindowsCapture(
            draw_border=True,
            monitor_index=1,
            minimum_update_interval=1000
        )
        assert capture is not None


class TestWindowsCaptureFrameSave:
    """测试帧保存功能"""

    def test_frame_save_as_image(self):
        """测试保存帧为图片"""
        import windows_capture

        capture = windows_capture.WindowsCapture(
            cursor_capture=False,
            draw_border=False,
            monitor_index=1,
            minimum_update_interval=200
        )

        saved_path = None

        @capture.event
        def on_frame_arrived(frame, capture_ctrl):
            nonlocal saved_path
            with tempfile.NamedTemporaryFile(suffix='.png', delete=False) as f:
                saved_path = f.name

            frame.save_as_image(saved_path)
            capture_ctrl.stop()

        @capture.event
        def on_closed():
            pass

        capture.start()

        # 等待保存，最多 5 秒
        timeout = 5
        start = time.time()
        while saved_path is None and time.time() - start < timeout:
            time.sleep(0.1)

        # 验证文件存在
        if saved_path and os.path.exists(saved_path):
            file_size = os.path.getsize(saved_path)
            assert file_size > 0
            os.unlink(saved_path)
        else:
            pytest.fail("未成功保存帧")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "-s"])