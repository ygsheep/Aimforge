"""系统监控服务 - 采集系统状态（CPU、GPU、内存等）"""
import threading
import time
import platform
import subprocess
from typing import Optional
from dataclasses import dataclass

import psutil

from loguru import logger

# 尝试导入 GPU 监控库
_PYNVML_AVAILABLE = False
try:
    import pynvml
    _PYNVML_AVAILABLE = True
except ImportError:
    pass


@dataclass
class SystemStatus:
    """系统状态数据"""
    fps: float = 0
    gpu_usage: int = 0
    gpu_memory_used: int = 0
    gpu_memory_total: int = 0
    model: str = ""
    capture_status: str = "idle"


def _get_gpu_info_powershell() -> tuple[str, str, int]:
    """通过 PowerShell 获取 GPU 信息（支持 Windows 11+）"""
    try:
        ps_script = '''
$gpus = Get-CimInstance -ClassName Win32_VideoController | Where-Object {
    $_.Name -notmatch 'virtual|software|microsoft basic'
}
if ($gpus) {
    # 取第一个非虚拟的 GPU
    $gpu = $gpus[0]
    Write-Output $gpu.Name
    Write-Output $gpu.AdapterRAM
}
'''
        result = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            timeout=10,
        )
        lines = [l.strip() for l in result.stdout.strip().split("\n") if l.strip()]
        if len(lines) >= 1:
            name = lines[0]
            vram = 0
            if len(lines) >= 2 and lines[1].isdigit():
                vram = int(lines[1]) // (1024 * 1024)  # MB
            # 如果显存返回 0，从名称推断
            if vram == 0:
                name_lower = name.lower()
                # 常见显存大小推断
                if "24gb" in name_lower:
                    vram = 24576
                elif "16gb" in name_lower:
                    vram = 16384
                elif "12gb" in name_lower:
                    vram = 12288
                elif "8gb" in name_lower:
                    vram = 8192
                elif "6gb" in name_lower:
                    vram = 6144
                elif "4gb" in name_lower:
                    vram = 4096
                elif "2gb" in name_lower:
                    vram = 2048
            return name, name, vram
    except Exception as e:
        logger.debug(f"PowerShell GPU query failed: {e}")
    return "", "", 0


class SystemMonitor:
    """系统状态监控器 - 支持多厂商显卡"""

    _instance: Optional["SystemMonitor"] = None
    _lock = threading.Lock()

    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        if hasattr(self, "_initialized"):
            return
        self._initialized = True

        self._gpu_type = "unknown"  # nvidia, amd, intel, unknown
        self._gpu_name = ""
        self._gpu_vram = 0
        self._nvml_handle = None
        self._fps = 0.0
        self._model = ""
        self._capture_status = "idle"
        self._frame_times: list[float] = []
        self._last_frame_time = 0.0

        self._init_gpu_monitoring()

    def _init_gpu_monitoring(self):
        """初始化 GPU 监控"""
        # 优先尝试 nVidia
        if _PYNVML_AVAILABLE:
            try:
                pynvml.nvmlInit()
                self._nvml_handle = pynvml.nvmlDeviceGetHandleByIndex(0)
                self._gpu_type = "nvidia"
                # 获取 GPU 名称
                name = pynvml.nvmlDeviceGetName(self._nvml_handle)
                self._gpu_name = name.decode() if isinstance(name, bytes) else name
                # 获取显存
                mem = pynvml.nvmlDeviceGetMemoryInfo(self._nvml_handle)
                self._gpu_vram = mem.total // (1024 * 1024)
                logger.info(f"GPU monitoring: nVidia - {self._gpu_name} ({self._gpu_vram}MB)")
                return
            except Exception as e:
                logger.debug(f"NVML init failed: {e}")

        # Windows 平台尝试 PowerShell
        if platform.system() == "Windows":
            name, _, vram = _get_gpu_info_powershell()
            if name:
                name_lower = name.lower()
                if "nvidia" in name_lower:
                    self._gpu_type = "nvidia"  # 无 pynvml 或权限不足
                elif "amd" in name_lower or "radeon" in name_lower:
                    self._gpu_type = "amd"
                elif "intel" in name_lower:
                    self._gpu_type = "intel"
                else:
                    self._gpu_type = "other"
                self._gpu_name = name
                self._gpu_vram = vram
                logger.info(f"GPU monitoring: {self._gpu_type} - {self._gpu_name} ({self._gpu_vram}MB VRAM)")
                return

        # 无 GPU 监控能力
        self._gpu_type = "none"
        logger.info("GPU monitoring: not available")

    def get_status(self) -> SystemStatus:
        """获取当前系统状态"""
        gpu_usage = 0
        gpu_memory_used = 0
        gpu_memory_total = 0

        # 根据 GPU 类型获取状态
        if self._gpu_type == "nvidia" and _PYNVML_AVAILABLE and self._nvml_handle:
            try:
                util = pynvml.nvmlDeviceGetUtilizationRates(self._nvml_handle)
                gpu_usage = util.gpu
                mem = pynvml.nvmlDeviceGetMemoryInfo(self._nvml_handle)
                gpu_memory_used = mem.used // (1024 * 1024)
                gpu_memory_total = mem.total // (1024 * 1024)
            except Exception as e:
                logger.debug(f"NVML status error: {e}")

        # 对于非 nVidia 显卡或无法获取利用率的情况
        if gpu_memory_total == 0:
            gpu_memory_total = self._gpu_vram

        return SystemStatus(
            fps=self._fps,
            gpu_usage=gpu_usage,
            gpu_memory_used=gpu_memory_used,
            gpu_memory_total=gpu_memory_total,
            model=self._model,
            capture_status=self._capture_status,
        )

    def update_fps(self, frame_time: float):
        """更新 FPS 计算"""
        current_time = time.time()
        if self._last_frame_time > 0:
            delta = current_time - self._last_frame_time
            if delta > 0:
                self._frame_times.append(delta)
                # 保持最近 30 帧
                if len(self._frame_times) > 30:
                    self._frame_times.pop(0)

                # 计算平均 FPS
                if self._frame_times:
                    avg_delta = sum(self._frame_times) / len(self._frame_times)
                    if avg_delta > 0:
                        self._fps = 1.0 / avg_delta

        self._last_frame_time = current_time

    def set_model(self, model: str):
        """设置当前模型名称"""
        self._model = model

    def set_capture_status(self, status: str):
        """设置捕获状态"""
        self._capture_status = status

    def shutdown(self):
        """关闭监控"""
        if _PYNVML_AVAILABLE:
            try:
                pynvml.nvmlShutdown()
            except Exception:
                pass


# 全局单例
system_monitor = SystemMonitor()