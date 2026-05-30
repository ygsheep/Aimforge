from typing import Optional
import asyncio
import numpy as np
import threading
import queue
import uuid
from datetime import datetime
from loguru import logger
from app.core.config import settings
from app.core.logger import get_logger

log = get_logger("capture")

# 数据集元数据管理
from app.datasets.metadata import dataset_metadata

# 系统窗口类名 - 这些窗口不显示在列表中
SYSTEM_WINDOW_CLASSES = [
    "Shell_TrayWnd",          # 任务栏
    "Shell_SecondaryTrayWnd", # 辅助任务栏
    "DV2ControlHost",         # 开始菜单
    "Windows.UI.Core.CoreWindow",  # UWP 通知
    "ApplicationFrameWindow", # UWP 应用外框
    "Windows.UI.Core.WindowManagerProxy",
    "Progman",                # 桌面
    "WorkerW",                # 桌面工作区
    "DVCMainWindow",          # DVidyo
    "SysShadow",              # 窗口阴影
    "Button",                 # 各种按钮
    "Windows.Internal.Shell.TabProxyWindow",
]

# 系统进程名 - 这些进程的窗口不显示
SYSTEM_PROCESSES = [
    "explorer.exe",
    "systemsettings.exe",     # 设置
    "searchui.exe",           # 搜索
    "searchhost.exe",         # 搜索
    "shellexperiencehost.exe",# 开始菜单
    "textinputhost.exe",      # 输入法
    "runtimebroker.exe",
    "sihost.exe",
    "ctfmon.exe",
    "dwm.exe",                # 桌面窗口管理器
    "applicationframehost.exe", # UWP 容器
    "startmenuexperiencehost.exe",
    "widgets.exe",
    "gamebarui.exe",
    "gamebarfdservice.exe",
    "webviewhost.exe",
    "systemsettings.exe",
    "securityhealthservice.exe",
    "msmpeng.exe",            # Windows Defender
    "nissrv.exe",             # Norton
    "avp.exe",                # Kaspersky
    "360sd.exe",              # 360
    "KSafe.exe",              # 360
    "QQPCTray.exe",           # QQ 管家
    "safeagent.exe",          # 安全卫士
    # 以下进程保留，用于游戏捕获
    # "WeChat.exe",           # 微信
    # "TIM.exe",              # TIM
    # "QQ.exe",               # QQ
    # "Discord.exe",
    # "Spotify.exe",
    # "steamwebhelper.exe",   # Steam 网页助手（游戏窗口可能用到）
]


class CaptureService:
    """Screen capture service using windows_capture library - v1.2 spec"""

    def __init__(self):
        self._capture = None
        self._capture_control = None  # 保存 CaptureControl 对象用于停止
        self._is_capturing = False
        self._current_window_id: Optional[str] = None
        self._current_monitor_index: Optional[int] = None
        self._fps = settings.default_fps
        self._quality = 80
        self._scale = 1.0
        self._frame_buffer: queue.Queue = queue.Queue(maxsize=10)
        self._capture_task: Optional[asyncio.Task] = None
        self._frame_id = 0
        self._capture_thread: Optional[threading.Thread] = None
        self._monitors_cache = []
        self._initialized = False

        # 帧组管理
        self._clips: dict[str, dict] = {}  # clip_id -> clip data
        self._current_clip_id: Optional[str] = None  # 当前捕获的 clip

    async def initialize(self):
        """Initialize capture module"""
        try:
            import windows_capture
            log.info("Capture service initialized (windows_capture library)")
            self._initialized = True
        except ImportError as e:
            log.error(f"Failed to import windows_capture: {e}")
            raise ImportError(f"windows_capture library not available: {e}")

    def _get_windows_using_win32(self) -> list:
        """Get list of windows using Windows API (win32gui)"""
        try:
            import win32gui
            import win32process
            import psutil
        except ImportError as e:
            log.warning(f"win32gui not available: {e}")
            return []

        windows = []

        def enum_callback(hwnd, _):
            """Callback for EnumWindows"""
            try:
                # Check if window is visible
                if not win32gui.IsWindowVisible(hwnd):
                    return

                # Get window title
                title = win32gui.GetWindowText(hwnd)
                if not title:
                    return

                # Get window class name
                class_name = win32gui.GetClassName(hwnd)

                # 过滤系统窗口类名
                if class_name in SYSTEM_WINDOW_CLASSES:
                    return

                # Get process ID
                _, pid = win32process.GetWindowThreadProcessId(hwnd)

                # Get process name
                try:
                    process = psutil.Process(pid)
                    process_name = process.name().lower()
                except (psutil.NoSuchProcess, psutil.AccessDenied):
                    return

                # 过滤系统进程
                if process_name in SYSTEM_PROCESSES:
                    return

                # 获取窗口风格
                style = win32gui.GetWindowLong(hwnd, -16)  # GWL_STYLE
                # WS_POPUP = 0x800000, WS_CHILD = 0x40000000
                # 过滤弹出式窗口和子窗口（通常不是用户可见的主要窗口）
                # 但保留 WS_OVERLAPPEDWINDOW 类型的窗口
                is_popup = (style & 0x80000000) != 0
                is_child = (style & 0x40000000) != 0

                # 如果是弹出窗口或子窗口，检查是否有有效标题（不是临时窗口）
                if is_popup or is_child:
                    # 一些应用如游戏会有临时弹出窗口，检查窗口大小
                    pass  # 暂时保留，让后续的大小检查过滤

                # Get window rectangle
                try:
                    rect = win32gui.GetWindowRect(hwnd)
                    x, y, x2, y2 = rect
                    width = x2 - x
                    height = y2 - y
                except:
                    width, height = 0, 0

                # Skip minimized windows 和 太小窗口
                if width <= 100 or height <= 100:
                    return

                # 过滤掉非用户应用的窗口（如通知窗口等）
                if width >= 3840 or height >= 2160:
                    # 4K 及以上可能是多显示器合并或其他原因
                    pass

                windows.append({
                    "id": f"hwnd_{hwnd}",
                    "title": title,
                    "class_name": class_name,
                    "process_id": pid,
                    "process_name": process_name,
                    "rect": {
                        "x": x,
                        "y": y,
                        "width": width,
                        "height": height
                    },
                    "hwnd": hwnd
                })

            except Exception as e:
                log.debug(f"Error processing window: {e}")

            return True  # Continue enumeration

        try:
            win32gui.EnumWindows(enum_callback, None)
        except Exception as e:
            log.error(f"Failed to enumerate windows: {e}")

        return windows

    def _get_monitors_internal(self) -> list:
        """Internal method to get monitors"""
        import windows_capture

        try:
            test_capture = windows_capture.WindowsCapture(
                cursor_capture=False,
                draw_border=False,
                monitor_index=1,
                minimum_update_interval=10000
            )
            del test_capture
        except Exception as e:
            log.warning(f"Monitor 1 may not be available: {e}")

        return [{
            "index": 1,
            "name": "Primary Monitor",
            "width": 1920,
            "height": 1080,
            "is_primary": True
        }]

    def get_monitors(self) -> list:
        """Get list of available monitors"""
        if not self._monitors_cache:
            self._monitors_cache = self._get_monitors_internal()
        return self._monitors_cache

    def get_windows(self) -> list:
        """Get list of available windows - v1.2 spec (real-time)"""
        # Always get fresh window list - windows can open/close anytime
        windows = self._get_windows_using_win32()

        if not windows:
            log.info("No target windows (cs2.exe/steam.exe) found")

        return windows

    def _compress_frame(self, frame_data: np.ndarray, quality: int) -> bytes:
        """Compress frame to JPEG bytes"""
        import cv2

        # Apply scale
        if self._scale != 1.0:
            h, w = frame_data.shape[:2]
            new_w, new_h = int(w * self._scale), int(h * self._scale)
            frame_data = cv2.resize(frame_data, (new_w, new_h))

        # BGRA to RGB
        if len(frame_data.shape) == 3 and frame_data.shape[2] == 4:
            rgb_data = cv2.cvtColor(frame_data, cv2.COLOR_BGRA2BGR)
        else:
            rgb_data = frame_data

        # Encode as JPEG
        encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), quality]
        _, buffer = cv2.imencode('.jpg', rgb_data, encode_param)
        return buffer.tobytes()

    def _save_frame_to_disk(self, clip_id: str, frame_index: int, jpeg_data: bytes) -> str:
        """保存帧到磁盘，返回保存路径"""
        import os

        # 确保目录存在
        frames_dir = settings.datasets_dir / "temp_frames" / clip_id
        frames_dir.mkdir(parents=True, exist_ok=True)

        # 保存文件
        frame_filename = f"frame_{frame_index:06d}.jpg"
        frame_path = frames_dir / frame_filename
        frame_path.write_bytes(jpeg_data)

        return str(frame_path)

    def _batch_save_clip(self, clip_id: str) -> bool:
        """批量保存 clip（stop 时调用）"""
        if clip_id not in self._clips:
            return False

        clip = self._clips[clip_id]
        if clip.get("is_saved"):
            return True  # 已保存

        try:
            # 创建保存目录
            save_dir = settings.datasets_dir / "unlabeled" / clip_id
            save_dir.mkdir(parents=True, exist_ok=True)

            # 移动临时文件或直接使用临时目录
            temp_dir = settings.datasets_dir / "temp_frames" / clip_id

            if temp_dir.exists():
                # 移动文件
                import shutil
                for f in temp_dir.glob("frame_*.jpg"):
                    shutil.move(str(f), save_dir / f.name)
                # 删除临时目录
                shutil.rmtree(temp_dir)
            else:
                # 没有临时文件（可能低帧率实时保存已经移动过了）
                pass

            # 更新元数据
            clip["saved_dir"] = str(save_dir)
            clip["is_saved"] = True
            dataset_metadata.update_clip(clip_id, {
                "saved_dir": str(save_dir),
                "is_saved": True,
            })

            log.info(f"[_batch_save_clip] Clip {clip_id} saved to {save_dir}")
            return True

        except Exception as e:
            log.error(f"[_batch_save_clip] Failed to save clip {clip_id}: {e}")
            return False

    def _capture_thread_func(self, window_id: str):
        """Capture thread function - runs in separate thread"""
        import windows_capture
        import time

        try:
            log.info(f"[_capture_thread] Starting for {window_id}")

            # 帧计数器，用于检测是否收到帧
            frame_received = False

            # 帧率控制 - 使用高精度计时器
            target_fps = self._fps
            frame_interval = 1.0 / target_fps if target_fps > 0 else 0
            last_frame_time = 0.0  # 使用 perf_counter 初始化

            # Parse window_id - 优先尝试窗口捕获
            capture = None
            capture_type = "window"  # 默认

            if window_id.startswith("hwnd_"):
                # Window capture by HWND
                hwnd = int(window_id.split("_")[1])
                log.info(f"[_capture_thread] Creating capture for HWND {hwnd}")
                capture = windows_capture.WindowsCapture(
                    cursor_capture=False,
                    draw_border=False,
                    window_hwnd=hwnd
                )
            elif window_id.startswith("monitor_"):
                # Monitor capture by index
                monitor_index = int(window_id.split("_")[1])
                log.info(f"[_capture_thread] Creating capture for monitor {monitor_index}")
                capture = windows_capture.WindowsCapture(
                    cursor_capture=False,
                    draw_border=False,
                    monitor_index=monitor_index
                )
                capture_type = "monitor"
            else:
                log.info(f"[_capture_thread] Creating capture for default monitor")
                capture = windows_capture.WindowsCapture(
                    cursor_capture=False,
                    draw_border=False,
                    monitor_index=1
                )
                capture_type = "monitor"

            log.info(f"[_capture_thread] Capture object created, setting up events")

            # 使用 closure 捕获帧率控制变量
            def make_frame_handler():
                _last_time = 0.0
                _frame_count = 0
                _skip_count = 0

                def on_frame_arrived(frame, capture_ctrl):
                    nonlocal frame_received, _last_time, _frame_count, _skip_count
                    frame_received = True

                    # 高精度帧率控制
                    if target_fps > 0:
                        current_time = time.perf_counter()
                        elapsed = current_time - _last_time

                        # 如果还未到达下一帧的时间，跳过
                        if elapsed < frame_interval:
                            _skip_count += 1
                            return

                        # 更新帧时间
                        _last_time = current_time

                    _frame_count += 1

                    try:
                        img = frame.frame_buffer

                        if len(img.shape) == 3 and img.shape[2] == 4:
                            img = frame.convert_to_bgr().frame_buffer

                        jpeg_data = self._compress_frame(img, self._quality)

                        # ============== 双写策略 ==============
                        # 低帧率(≤15): 实时保存到磁盘（不丢数据）
                        # 高帧率(>15): 仅内存缓存 + stop时批量保存
                        should_save_realtime = target_fps <= 15
                        periodic_save_interval = 100  # 每 100 帧定期保存

                        if self._current_clip_id and self._current_clip_id in self._clips:
                            frame_index = self._frame_id
                            clip = self._clips[self._current_clip_id]

                            # 记录帧信息
                            frame_info = {
                                "index": frame_index,
                                "timestamp": datetime.now().isoformat(),
                                "image_size": len(jpeg_data),
                            }

                            # 低帧率：实时保存
                            if should_save_realtime:
                                saved_path = self._save_frame_to_disk(self._current_clip_id, frame_index, jpeg_data)
                                frame_info["saved_path"] = saved_path
                                frame_info["saved"] = True

                            # 高帧率：定期保存（防崩溃丢太多）
                            elif _frame_count % periodic_save_interval == 0:
                                saved_path = self._save_frame_to_disk(self._current_clip_id, frame_index, jpeg_data)
                                frame_info["saved_path"] = saved_path
                                frame_info["saved"] = True
                                # 更新元数据
                                dataset_metadata.update_clip(self._current_clip_id, {
                                    "frame_count": clip["frame_count"],
                                    "frames": clip["frames"],
                                })

                            clip["frames"].append(frame_info)
                            clip["frame_count"] = len(clip["frames"])

                        # 放入帧缓冲区（供 WebSocket 推送）
                        try:
                            while not self._frame_buffer.empty():
                                try:
                                    self._frame_buffer.get_nowait()
                                except queue.Empty:
                                    break
                            self._frame_buffer.put_nowait((self._frame_id, jpeg_data))
                        except queue.Full:
                            pass

                        if _frame_count % 30 == 0:  # 每30帧打印一次日志
                            log.info(f"[_capture_thread] Frame: id={self._frame_id}, realtime_save={should_save_realtime}")

                        self._frame_id += 1

                    except Exception as e:
                        log.error(f"Frame processing error: {e}")

                return on_frame_arrived

            on_frame_arrived = make_frame_handler()
            capture.event(on_frame_arrived)

            @capture.event
            def on_closed():
                log.info("=== Capture source closed ===")
                self._is_capturing = False

            log.info(f"[_capture_thread] Calling capture.start_free_threaded()")
            self._capture_control = capture.start_free_threaded()
            log.info(f"[_capture_thread] start_free_threaded() returned, capture running")

            # 等待 3 秒，检查是否收到帧
            # 如果没有收到帧，可能是窗口不支持（D3D 独占），切换到屏幕捕获
            # 注意：检查 _is_capturing 状态，如果已停止则不再执行回退
            time.sleep(3)

            # 在执行回退前检查是否已经被停止
            if not self._is_capturing:
                log.info("[_capture_thread] Capture stopped, skipping fallback")
                return

            if not frame_received and capture_type == "window":
                log.warning(f"[_capture_thread] No frames received from window, falling back to monitor capture")

                # 重新创建新的 capture 对象用于屏幕捕获
                capture = windows_capture.WindowsCapture(
                    cursor_capture=False,
                    draw_border=False,
                    monitor_index=1
                )

                # 同样使用帧率控制
                def make_fallback_handler():
                    _last_time = 0.0
                    _frame_count = 0
                    _skip_count = 0

                    def on_frame_arrived(frame, capture_ctrl):
                        nonlocal frame_received, _last_time, _frame_count, _skip_count
                        # 检查是否已停止
                        if not self._is_capturing:
                            return

                        # 帧率控制
                        if target_fps > 0:
                            current_time = time.perf_counter()
                            elapsed = current_time - _last_time
                            if elapsed < frame_interval:
                                _skip_count += 1
                                return
                            _last_time = current_time

                        frame_received = True
                        _frame_count += 1

                        try:
                            img = frame.frame_buffer
                            if len(img.shape) == 3 and img.shape[2] == 4:
                                img = frame.convert_to_bgr().frame_buffer
                            jpeg_data = self._compress_frame(img, self._quality)
                            try:
                                while not self._frame_buffer.empty():
                                    try:
                                        self._frame_buffer.get_nowait()
                                    except queue.Empty:
                                        break
                                self._frame_buffer.put_nowait((self._frame_id, jpeg_data))
                                if _frame_count % 30 == 0:
                                    log.info(f"[_capture_thread] Frame queued (fallback): id={self._frame_id}, skipped={_skip_count}")
                                self._frame_id += 1
                            except queue.Full:
                                pass
                        except Exception as e:
                            log.error(f"Frame processing error (fallback): {e}")

                    return on_frame_arrived

                fallback_handler = make_fallback_handler()
                capture.event(fallback_handler)

                @capture.event
                def on_closed():
                    log.info("=== Fallback capture closed ===")
                    self._is_capturing = False

                self._capture_control = capture.start_free_threaded()
                log.info(f"[_capture_thread] Fallback monitor capture started")

            log.info(f"[_capture_thread] Capture loop running in background")

        except Exception as e:
            log.error(f"Capture thread error: {e}")
            import traceback
            log.error(traceback.format_exc())
            self._is_capturing = False

    async def start_capture(self, window_id: str,
                           fps: int = 30,
                           quality: int = 80,
                           scale: float = 1.0) -> bool:
        """Start screen capture - v1.2 spec"""
        if self._is_capturing:
            await self.stop_capture()

        self._current_window_id = window_id
        self._fps = fps
        self._quality = quality
        self._scale = scale
        self._frame_id = 0
        self._is_capturing = True

        # 自动创建新帧组
        clip_id = f"clip_{uuid.uuid4().hex[:8]}"
        self._current_clip_id = clip_id
        self._clips[clip_id] = {
            "id": clip_id,
            "name": f"Clip_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "window_id": window_id,
            "fps": fps,  # 录制时的目标帧率
            "start_time": datetime.now().isoformat(),
            "end_time": None,
            "frame_count": 0,
            "frames": [],  # frame_id, timestamp, image_data
            "is_saved": False,
            "saved_frame_indices": [],  # 用户选择的帧索引
        }
        # 持久化保存
        dataset_metadata.add_clip(self._clips[clip_id])
        log.info(f"[start_capture] Created clip: {clip_id}, fps={fps}")

        log.info(f"Starting capture: window_id={window_id}, fps={fps}, quality={quality}, scale={scale}")

        self._capture_thread = threading.Thread(
            target=self._capture_thread_func,
            args=(window_id,),
            daemon=True
        )
        self._capture_thread.start()

        return True

    async def stop_capture(self):
        """Stop screen capture"""
        self._is_capturing = False

        # 更新当前 clip 的结束时间并持久化
        clip_id_to_save = None
        if self._current_clip_id and self._current_clip_id in self._clips:
            clip = self._clips[self._current_clip_id]
            clip["end_time"] = datetime.now().isoformat()
            # 检查是否需要批量保存（高帧率情况下）
            if clip["frame_count"] > 0 and not clip.get("is_saved"):
                clip_id_to_save = self._current_clip_id
            log.info(f"[stop_capture] Clip {self._current_clip_id} ended with {clip['frame_count']} frames")

        # 尝试通过 CaptureControl 停止捕获
        if self._capture_control:
            try:
                log.info("[stop_capture] Calling capture_control.stop()")
                self._capture_control.stop()
                self._capture_control.wait()  # 等待捕获线程结束
                log.info("[stop_capture] capture_control stopped")
            except Exception as e:
                log.error(f"[stop_capture] Error stopping capture control: {e}")
            finally:
                self._capture_control = None

        # 等待捕获线程结束
        if self._capture_thread and self._capture_thread.is_alive():
            log.info("[stop_capture] Waiting for capture thread...")
            self._capture_thread.join(timeout=2.0)
            self._capture_thread = None

        # 高帧率：stop 时批量保存所有剩余帧
        if clip_id_to_save:
            self._batch_save_clip(clip_id_to_save)

        # 清空帧缓冲区
        while not self._frame_buffer.empty():
            try:
                self._frame_buffer.get_nowait()
            except queue.Empty:
                break

        log.info("Capture stopped")

    def get_clips(self) -> list:
        """获取所有帧组"""
        return list(self._clips.values())

    def get_clip(self, clip_id: str) -> Optional[dict]:
        """获取指定帧组"""
        return self._clips.get(clip_id)

    def delete_clip(self, clip_id: str) -> bool:
        """删除帧组"""
        if clip_id in self._clips:
            del self._clips[clip_id]
            if self._current_clip_id == clip_id:
                self._current_clip_id = None
            # 持久化删除
            dataset_metadata.delete_clip(clip_id)
            return True
        return False

    def mark_frames_saved(self, clip_id: str, frame_indices: list[int], saved_dir: str = None):
        """标记指定帧为已保存"""
        if clip_id in self._clips:
            self._clips[clip_id]["saved_frame_indices"] = frame_indices
            self._clips[clip_id]["is_saved"] = True
            updates = {
                "saved_frame_indices": frame_indices,
                "is_saved": True,
            }
            if saved_dir:
                updates["saved_dir"] = saved_dir
            dataset_metadata.update_clip(clip_id, updates)
            log.info(f"[mark_frames_saved] Clip {clip_id} saved frames: {frame_indices}")

    async def get_frame(self) -> Optional[tuple]:
        """Get next frame from buffer (async, non-blocking)"""
        try:
            loop = asyncio.get_event_loop()
            frame_data = await loop.run_in_executor(
                None,
                lambda: self._frame_buffer.get(timeout=0.5)
            )
            log.info(f"[get_frame] Retrieved frame: {frame_data[0]}, size={len(frame_data[1])}")
            return frame_data
        except queue.Empty:
            return None
        except Exception as e:
            log.error(f"[get_frame] Error: {e}")
            return None

    def get_current_config(self) -> dict:
        """Get current capture configuration"""
        return {
            "is_capturing": self._is_capturing,
            "window_id": self._current_window_id,
            "fps": self._fps,
            "quality": self._quality,
            "scale": self._scale
        }


# Global service instance
capture_service = CaptureService()