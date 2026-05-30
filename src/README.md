# AimForge C++ Core Modules

## 结构

```
src/
├── CMakeLists.txt           # 构建配置
├── capture/                 # 屏幕捕获 (WGC) - TODO
│   └── ...
├── inference/               # TensorRT 推理 - TODO
│   └── ...
└── train/                   # 训练模块 - TODO
    └── ...
```

## 当前状态

所有 C++ 模块暂时 TODO，等待：
1. 后端 Python 服务完成
2. 确认 WGC 捕获方案
3. 确定 TensorRT 模型路径

## 构建说明

```bash
# Windows (需要 CUDA Toolkit + Visual Studio)
cd src
mkdir build && cd build
cmake .. -G "Visual Studio 17 2022" -A x64 -DCMAKE_BUILD_TYPE=Release
cmake --build . --config Release

# 复制到 backend
copy build\Release\aimforge_core.pyd ..\backend\app\wrappers\
```