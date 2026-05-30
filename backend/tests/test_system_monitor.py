"""系统监控服务测试"""
import pytest
import time


class TestSystemMonitor:
    """系统监控器测试"""

    def test_singleton(self):
        """测试单例模式"""
        from app.services.system_monitor import SystemMonitor

        monitor1 = SystemMonitor()
        monitor2 = SystemMonitor()
        assert monitor1 is monitor2

    def test_gpu_detection(self):
        """测试 GPU 检测"""
        from app.services.system_monitor import system_monitor

        # 验证 GPU 类型已检测
        assert system_monitor._gpu_type in ("nvidia", "amd", "intel", "other", "none")
        print(f"\nGPU Type: {system_monitor._gpu_type}")
        print(f"GPU Name: {system_monitor._gpu_name}")
        print(f"GPU VRAM: {system_monitor._gpu_vram}MB")

    def test_get_status(self):
        """测试获取系统状态"""
        from app.services.system_monitor import system_monitor

        status = system_monitor.get_status()

        # 验证返回类型
        assert hasattr(status, "fps")
        assert hasattr(status, "gpu_usage")
        assert hasattr(status, "gpu_memory_used")
        assert hasattr(status, "gpu_memory_total")
        assert hasattr(status, "model")
        assert hasattr(status, "capture_status")

        # 验证基本数值
        assert status.gpu_usage >= 0
        assert status.gpu_memory_total >= 0
        assert status.capture_status == "idle"

        print(f"\nSystem Status:")
        print(f"  FPS: {status.fps:.1f}")
        print(f"  GPU Usage: {status.gpu_usage}%")
        print(f"  GPU Memory: {status.gpu_memory_used}/{status.gpu_memory_total}MB")
        print(f"  Model: {status.model}")
        print(f"  Capture Status: {status.capture_status}")

    def test_set_model(self):
        """测试设置模型名称"""
        from app.services.system_monitor import system_monitor

        system_monitor.set_model("YOLOv8-Live")
        status = system_monitor.get_status()
        assert status.model == "YOLOv8-Live"

        # 清理
        system_monitor.set_model("")

    def test_set_capture_status(self):
        """测试设置捕获状态"""
        from app.services.system_monitor import system_monitor

        system_monitor.set_capture_status("running")
        status = system_monitor.get_status()
        assert status.capture_status == "running"

        system_monitor.set_capture_status("idle")
        status = system_monitor.get_status()
        assert status.capture_status == "idle"

    def test_fps_calculation(self):
        """测试 FPS 计算"""
        from app.services.system_monitor import system_monitor

        # 模拟帧时间
        system_monitor._frame_times.clear()
        system_monitor._last_frame_time = 0
        system_monitor._fps = 0

        # 模拟 30fps 的帧间隔
        for i in range(10):
            system_monitor.update_fps(time.time())
            time.sleep(0.033)  # ~30fps

        status = system_monitor.get_status()

        # FPS 应该在合理范围内
        assert status.fps > 0
        print(f"\nCalculated FPS: {status.fps:.1f}")


class TestGPUMonitoring:
    """GPU 监控能力测试"""

    def test_gpu_available(self):
        """测试 GPU 是否可用"""
        from app.services.system_monitor import system_monitor

        gpu_type = system_monitor._gpu_type
        gpu_name = system_monitor._gpu_name
        gpu_vram = system_monitor._gpu_vram

        print(f"\nGPU Information:")
        print(f"  Type: {gpu_type}")
        print(f"  Name: {gpu_name}")
        print(f"  VRAM: {gpu_vram}MB")

        # 验证 GPU 名称不为空
        if gpu_type != "none":
            assert gpu_name, "GPU name should not be empty when GPU is available"

    def test_nvidia_support(self):
        """测试 nVidia GPU 支持"""
        from app.services.system_monitor import system_monitor, _PYNVML_AVAILABLE

        print(f"\nnVidia Support:")
        print(f"  pynvml available: {_PYNVML_AVAILABLE}")
        print(f"  GPU type: {system_monitor._gpu_type}")

    def test_memory_info(self):
        """测试显存信息"""
        from app.services.system_monitor import system_monitor

        status = system_monitor.get_status()

        print(f"\nMemory Info:")
        print(f"  Total VRAM: {status.gpu_memory_total}MB")
        print(f"  Used VRAM: {status.gpu_memory_used}MB")
        print(f"  Usage: {status.gpu_usage}%")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "-s"])