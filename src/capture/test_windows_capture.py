# windows-capture 测试脚本

import windows_capture
import time
import os

def test_basic_capture():
    print("=== Windows Capture 测试 ===\n")

    # 1. 测试获取显示器信息
    print("1. 获取显示器列表...")
    monitors = windows_capture.Monitor.all()
    print(f"   找到 {len(monitors)} 个显示器:")
    for m in monitors:
        print(f"   - {m}")
    print()

    # 2. 测试获取主显示器
    print("2. 获取主显示器...")
    primary = windows_capture.Monitor.primary()
    print(f"   主显示器: {primary}")
    print()

    # 3. 测试 DXGI 截图
    print("3. 使用 DXGI API 截图...")
    try:
        with windows_capture.DxgiDuplicationApi(primary) as cap:
            # 获取一帧 (超时 33ms ≈ 30fps)
            frame = cap.acquire_next_frame(33)

            if frame:
                # 保存图片
                output_path = "test_screenshot.png"
                frame.save_as_image(output_path)
                print(f"   截图保存到: {output_path}")

                # 获取帧信息
                info = frame.frame_info()
                print(f"   帧信息: {info}")
            else:
                print("   未获取到帧")
    except Exception as e:
        print(f"   DXGI 截图失败: {e}")
    print()

    # 4. 测试 WGC 截图
    print("4. 使用 WGC API 截图...")
    try:
        # 使用 GraphicsCapturePicker 让用户选择 (在代码中我们直接用窗口)
        # 这里演示 WGC 模式
        print("   WGC API 测试需要用户交互，跳过")
    except Exception as e:
        print(f"   WGC 截图失败: {e}")
    print()

    # 5. 测试颜色格式
    print("5. 测试不同颜色格式...")
    try:
        with windows_capture.DxgiDuplicationApi(primary) as cap:
            frame = cap.acquire_next_frame(33)
            if frame:
                # 测试获取不同格式的数据
                rgba = frame.buffer()
                print(f"   RGBA 格式: {len(rgba)} bytes, shape: {frame.width()}x{frame.height()}")
    except Exception as e:
        print(f"   颜色格式测试失败: {e}")
    print()

    print("=== 测试完成 ===")

def test_continuous_capture():
    """连续捕获测试"""
    print("\n=== 连续捕获测试 ===\n")

    primary = windows_capture.Monitor.primary()
    print(f"捕获显示器: {primary}\n")

    frame_count = 0
    start_time = time.time()

    try:
        with windows_capture.DxgiDuplicationApi(primary) as cap:
            print("开始捕获 (按 Ctrl+C 停止)...\n")

            while True:
                frame = cap.acquire_next_frame(33)  # ~30 FPS

                if frame and frame.is_different():
                    frame_count += 1
                    elapsed = time.time() - start_time
                    fps = frame_count / elapsed if elapsed > 0 else 0

                    # 每 30 帧打印一次
                    if frame_count % 30 == 0:
                        print(f"帧: {frame_count}, FPS: {fps:.1f}, 尺寸: {frame.width()}x{frame.height()}")

                # 限制测试时间 10 秒
                if elapsed > 10:
                    break

    except KeyboardInterrupt:
        pass

    elapsed = time.time() - start_time
    fps = frame_count / elapsed if elapsed > 0 else 0
    print(f"\n捕获完成: {frame_count} 帧, 平均 FPS: {fps:.1f}")

if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1 and sys.argv[1] == "--continuous":
        test_continuous_capture()
    else:
        test_basic_capture()