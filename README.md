# AimForge

游戏 AI 标注训练工具 | Game AI Annotation & Training Tool

## 特性

- **屏幕捕获**: WGC 实时屏幕捕获，支持窗口/全屏选择
- **智能标注**: 模型辅助标注 + 手动标注修正
- **高性能推理**: TensorRT 加速，支持 60FPS 实时检测
- **LLM 辅助**: 本地 llama.cpp + 云端 API 支持
- **模型训练**: YOLOv10 训练脚本集成

## 技术栈

- **前端**: Tauri + React + TypeScript
- **后端**: FastAPI + Python
- **推理**: TensorRT
- **LLM**: llama.cpp

## 快速开始

### 前置要求

- Node.js 18+
- Python 3.10+
- Rust (for Tauri)

### 安装

```bash
# 安装前端依赖
cd frontend 
npm install

# 安装后端依赖
cd backend
pip install -r requirements.txt
```

### 开发

```bash
# 启动后端
cd backend
uvicorn app.main:app --reload

# 启动前端 (新终端)
cd frontend
npm run tauri:dev
```

### 构建

```bash
cd frontend
npm run tauri:build
```

## 项目结构

```
AimForge/
├── frontend/          # Tauri + React 前端
├── backend/           # FastAPI 后端
├── models/            # TensorRT 模型
├── datasets/          # 标注数据集
├── docs/              # 项目文档
└── plan/              # 设计文档
```

## 文档

- [项目概述](./plan/01-项目概述.md)
- [技术架构](./plan/02-技术架构.md)
- [功能模块](./plan/04-功能模块.md)
- [设计系统](./plan/DESIGN.md)

## 许可证

MIT