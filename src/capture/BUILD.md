# AimForge Capture 模块构建指南

## 环境要求

- Windows 10 1903 或更高版本
- Visual Studio 2019 或更高版本 (带 C++ 开发工具)
- Python 3.8+
- CMake 3.18+
- Windows 10 SDK (10.0.18362.0 或更高)

## 构建步骤

### 1. 创建构建目录

```powershell
cd src/capture
mkdir build
cd build
```

### 2. 配置 CMake

```powershell
# 使用 Visual Studio 生成器
cmake .. -G "Visual Studio 17 2022" -A x64 `
    -DPython3_ROOT_DIR=$env:PYTHON_HOME `
    -DCMAKE_BUILD_TYPE=Release
```

### 3. 构建模块

```powershell
cmake --build . --config Release
```

### 4. 安装模块

```powershell
# 复制到 Python 包目录
cp Release/aimforge_capture.pyd $env:PYTHON_HOME/Lib/site-packages/
```

## 使用构建脚本

项目提供了自动构建脚本：

```powershell
.\build_capture.ps1
```

## 测试

```powershell
cd ../..
pytest src/tests/test_capture.py -v
```

## 已知问题

1. **WGC API 支持**: 需要 Windows 10 1903+ 版本
2. **权限**: 首次运行可能需要授予屏幕录制权限
3. **游戏窗口**: 某些全屏游戏可能需要以管理员权限运行

## 模块功能

- `Capture.get_monitors()` - 获取显示器列表
- `Capture.get_windows()` - 获取窗口列表  
- `Capture.get_game_windows()` - 获取游戏窗口
- `Capture.screenshot_monitor(id)` - 截取显示器截图
- `Capture.screenshot_window(hwnd)` - 截取窗口截图
- `Capture.start_capture(hwnd, fps)` - 开始录制
- `Capture.get_frame()` - 获取帧数据
- `Capture.stop_capture()` - 停止录制