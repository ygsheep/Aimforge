# AimForge - API 设计

## 1. API 概述

### 1.1 架构说明

- **通信协议**: HTTP + WebSocket
- **数据格式**: JSON
- **认证**: 暂无需认证（本地应用）

### 1.2 基础路径

| 环境 | 基础路径 |
|------|----------|
| 开发 | http://localhost:8000 |
| 生产 | http://localhost:8000 |

### 1.3 响应格式

```typescript
// 成功响应
interface SuccessResponse<T> {
  code: 0;
  message: string;
  data: T;
}

// 错误响应
interface ErrorResponse {
  code: number;       // 错误码
  message: string;    // 错误信息
  details?: any;      // 详细错误信息
}

// 响应码定义
enum ResponseCode {
  SUCCESS = 0,
  BAD_REQUEST = 400,
  NOT_FOUND = 404,
  SERVER_ERROR = 500,
  MODEL_NOT_FOUND = 1001,
  CAPTURE_ERROR = 1002,
  INFERENCE_ERROR = 1003
}
```

## 2. 捕获 API

### 2.1 获取窗口列表

```
GET /api/capture/windows
```

**响应**:
```json
{
  "code": 0,
  "data": [
    {
      "id": "window_123",
      "title": "Game.exe",
      "class_name": "UnityWndClass",
      "process_id": 4567,
      "rect": { "x": 0, "y": 0, "width": 1920, "height": 1080 }
    }
  ]
}
```

### 2.2 创建捕获会话

```
POST /api/captures
```

**请求体**:
```json
{
  "window_id": "window_123",
  "fps": 30,
  "quality": 80,
  "scale": 1.0
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| window_id | string | 是 | 窗口 ID |
| fps | int | 否 | 帧率 (1/30/60), 默认 30 |
| quality | int | 否 | JPEG 质量 (0-100), 默认 80 |
| scale | float | 否 | 缩放比例, 默认 1.0 |

**响应**:
```json
{
  "code": 0,
  "message": "Capture started"
}
```

### 2.3 停止捕获会话

```
DELETE /api/captures
```

**响应**:
```json
{
  "code": 0,
  "message": "Capture stopped"
}
```

### 2.4 获取当前活跃会话

```
GET /api/captures/active
```

**响应**:
```json
// 有活跃会话
{
  "code": 0,
  "data": {
    "id": "capture_123",
    "window_id": "window_456",
    "status": "running",
    "fps": 30,
    "started_at": "2026-05-30T10:00:00Z"
  }
}

// 无活跃会话
{
  "code": 0,
  "data": null
}
```

### 2.5 保存关键帧

```
POST /api/frames
```

**请求体**:
```json
{
  "frame_data": "base64_encoded_image"
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "frame_id": "frame_abc123",
    "image_path": "/datasets/frames/frame_abc123.jpg"
  }
}
```

### 2.6 获取历史帧列表

```
GET /api/frames
```

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| page | int | 页码, 默认 1 |
| page_size | int | 每页数量, 默认 20 |
| dataset_id | string | 按数据集过滤 |

**响应**:
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "frame_id": "frame_001",
        "image_path": "/datasets/frames/frame_001.jpg",
        "captured_at": "2026-05-30T10:00:00Z",
        "dataset_id": null,
        "width": 1920,
        "height": 1080
      }
    ],
    "total": 100,
    "page": 1,
    "page_size": 20
  }
}
```

### 2.7 批量保留帧到数据集

```
POST /api/datasets/{dataset_id}/frames
```

**请求体**:
```json
{
  "frame_ids": ["frame_001", "frame_002", "frame_003"]
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "added_count": 3,
    "dataset_id": "dataset_abc"
  }
}
```

## 数据集管理 API

### 数据集列表

```
GET /api/datasets
```

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| page | int | 页码, 默认 1 |
| page_size | int | 每页数量, 默认 20 |

**响应**:
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "dataset_abc",
        "name": "my_dataset",
        "description": "游戏数据集",
        "frame_count": 100,
        "created_at": "2026-05-30T10:00:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "page_size": 20
  }
}
```

### 创建数据集

```
POST /api/datasets
```

**请求体**:
```json
{
  "name": "my_dataset",
  "description": "游戏数据集"
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "id": "dataset_abc",
    "name": "my_dataset",
    "description": "游戏数据集",
    "frame_count": 0,
    "created_at": "2026-05-30T10:00:00Z"
  }
}
```

### 获取数据集详情

```
GET /api/datasets/{dataset_id}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "id": "dataset_abc",
    "name": "my_dataset",
    "description": "游戏数据集",
    "frame_count": 100,
    "class_distribution": {
      "person": 50,
      "radar": 30,
      "enemy": 20
    },
    "created_at": "2026-05-30T10:00:00Z"
  }
}
```

### 删除数据集

```
DELETE /api/datasets/{dataset_id}
```

**响应**:
```json
{
  "code": 0,
  "message": "Dataset deleted"
}
```

## 3. 帧组管理 API

### 3.1 获取所有帧组

```
GET /api/clips
```

**说明**: 获取所有帧组列表（包含持久化和内存中正在进行的）

**响应**:
```json
{
  "code": 0,
  "message": "获取到 2 个帧组",
  "data": [
    {
      "id": "clip_abc123",
      "name": "Clip_20260530_120000",
      "window_id": "hwnd_1311040",
      "fps": 60,
      "start_time": "2026-05-30T12:00:00",
      "end_time": "2026-05-30T12:01:30",
      "frame_count": 1800,
      "is_saved": false,
      "saved_frame_indices": [],
      "frames": [
        {
          "index": 0,
          "timestamp": "2026-05-30T12:00:00.001",
          "image_size": 45678,
          "saved": true,
          "saved_path": "datasets/temp_frames/clip_abc123/frame_000001.jpg"
        }
      ]
    }
  ]
}
```

### 3.2 获取指定帧组

```
GET /api/clips/{clip_id}
```

**响应**: 同上，返回单个帧组详情

### 3.3 删除帧组

```
DELETE /api/clips/{clip_id}
```

**响应**:
```json
{
  "code": 0,
  "message": "Clip deleted"
}
```

### 3.4 导出帧组到数据集

```
POST /api/clips/{clip_id}/export
```

**请求体**:
```json
{
  "frame_indices": [0, 5, 10, 15]
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| frame_indices | int[] | 否 | 要导出的帧索引，不传则导出全部 |

**响应**:
```json
{
  "code": 0,
  "message": "已导出 4 帧到数据集",
  "data": {
    "clip_id": "clip_abc123",
    "saved_count": 4,
    "saved_dir": "datasets/unlabeled/clip_abc123"
  }
}
```

## 4. 推理 API

### 3.1 运行推理

```
POST /api/inference/run
```

**请求体**:
```json
{
  "image": "base64_encoded_image",
  "confidence": 0.5,
  "iou_threshold": 0.45
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "inference_time": 8.5,
    "detections": [
      {
        "id": "det_001",
        "class_id": 0,
        "class_name": "person",
        "confidence": 0.95,
        "bbox": { "x": 100, "y": 200, "width": 80, "height": 150 }
      }
    ]
  }
}
```

### 3.2 批量推理

```
POST /api/inference/batch
```

**请求体**:
```json
{
  "images": ["base64_1", "base64_2"],
  "confidence": 0.5
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "results": [
      { "image_index": 0, "detections": [...] },
      { "image_index": 1, "detections": [...] }
    ],
    "total_time": 150.0,
    "avg_time": 7.5
  }
}
```

### 3.3 推理统计

```
GET /api/inference/stats
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "total_inferences": 1000,
    "avg_inference_time": 8.5,
    "fps": 58.5,
    "gpu_memory_used": 512,
    "gpu_memory_total": 2048
  }
}
```

## 5. 标注 API

### 5.1 标注列表

```
GET /api/annotations
```

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| page | int | 页码, 默认 1 |
| page_size | int | 每页数量, 默认 20 |
| class_name | string | 按类别过滤 |

**响应**:
```json
{
  "code": 0,
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "page_size": 20
  }
}
```

### 5.2 获取标注详情

```
GET /api/annotations/{frame_id}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "frame_id": "frame_abc123",
    "objects": [...]
  }
}
```

### 5.3 保存标注

```
POST /api/annotations
```

**请求体**:
```json
{
  "frame_id": "frame_abc123",
  "image_path": "/datasets/frames/frame_abc123.jpg",
  "width": 1920,
  "height": 1080,
  "objects": [
    {
      "id": "obj_001",
      "class_id": 0,
      "class_name": "person",
      "bbox": { "type": "rect", "x": 100, "y": 200, "width": 80, "height": 150 },
      "is_manual": true,
      "verified": true
    },
    {
      "id": "obj_002",
      "class_id": 1,
      "class_name": "radar",
      "bbox": { "type": "circle", "cx": 1600, "cy": 900, "radius": 80 },
      "is_manual": true,
      "verified": true
    }
  ]
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "annotation_id": "ann_xyz789"
  }
}
```

### 5.4 获取标注

```
GET /api/label/{frame_id}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "frame_id": "frame_abc123",
    "objects": [...]
  }
}
```

### 5.5 标注列表

```
GET /api/label/list
```

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| page | int | 页码, 默认 1 |
| page_size | int | 每页数量, 默认 20 |
| class_name | string | 按类别过滤 |

**响应**:
```json
{
  "code": 0,
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "page_size": 20
  }
}
```

### 5.6 删除标注

```
DELETE /api/annotations/{frame_id}
```

**响应**:
```json
{
  "code": 0,
  "message": "Annotation deleted"
}
```

### 5.7 批量推理标注

```
POST /api/annotations/batch-infer
```

**请求体**:
```json
{
  "frame_ids": ["frame_001", "frame_002", "frame_003"],
  "confidence": 0.5
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "results": [
      { "frame_id": "frame_001", "detections": [...] },
      { "frame_id": "frame_002", "detections": [...] },
      { "frame_id": "frame_003", "detections": [...] }
    ]
  }
}
```

## 6. 模型管理 API

### 5.1 模型列表

```
GET /api/models
```

**响应**:
```json
{
  "code": 0,
  "data": [
    {
      "name": "yolov10n",
      "path": "/models/yolov10n.engine",
      "input_shape": [1, 3, 640, 640],
      "classes": ["person", "car"],
      "loaded": true,
      "size_mb": 25.5,
      "created_at": "2026-05-20"
    }
  ]
}
```

### 5.2 加载模型

```
POST /api/models/{name}/load
```

**请求体**:
```json
{
  "name": "yolov10n"
}
```

**响应**:
```json
{
  "code": 0,
  "message": "Model loaded successfully"
}
```

### 5.3 卸载模型

```
POST /api/models/{name}/unload
```

**请求体**:
```json
{
  "name": "yolov10n"
}
```

**响应**:
```json
{
  "code": 0,
  "message": "Model unloaded"
}
```

### 5.4 删除模型

```
DELETE /api/models/{name}
```

**响应**:
```json
{
  "code": 0,
  "message": "Model deleted"
}
```

### 5.5 模型详情

```
GET /api/models/{name}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "name": "yolov10n",
    "framework": "yolov10",
    "input_shape": [1, 3, 640, 640],
    "output_shape": [1, 84, 8400],
    "classes": ["person", "car"],
    "accuracy": 0.85,
    "size_mb": 25.5,
    "created_at": "2026-05-20"
  }
}
```

## 7. LLM API

### 6.1 聊天

```
POST /api/llm/chat
```

**请求体**:
```json
{
  "message": "帮我标注这张图片中的游戏人物",
  "image": "base64_encoded_image",
  "stream": true
}
```

**流式响应**:
```
data: {"type": "chunk", "content": "我看到"}
data: {"type": "chunk", "content": "图片中有"}
data: {"type": "chunk", "content": "一个人物"}
data: {"type": "done", "suggestions": [{"label": "player", "bbox": {...}}]}
```

### 6.2 标注建议

```
POST /api/llm/suggest
```

**请求体**:
```json
{
  "image": "base64_encoded_image",
  "context": {
    "existing_labels": ["person", "radar"]
  }
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "suggestions": [
      {
        "label": "enemy",
        "bbox": { "x": 500, "y": 300, "width": 60, "height": 100 },
        "reason": "红色的敌人角色，位于画面右侧"
      }
    ]
  }
}
```

### 6.3 标签推荐

```
POST /api/llm/suggest-labels
```

**请求体**:
```json
{
  "detections": [
    { "class_name": "unknown", "confidence": 0.9 }
  ],
  "context": "游戏场景，有雷达界面"
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "suggestions": [
      { "detection_id": "det_001", "suggested_label": "player", "confidence": 0.85 }
    ]
  }
}
```

### 6.4 切换后端

```
POST /api/llm/backend
```

**请求体**:
```json
{
  "backend": "llama.cpp",
  "config": {
    "model_path": "/models/llama-7b.gguf"
  }
}
```

**响应**:
```json
{
  "code": 0,
  "message": "Backend switched to llama.cpp"
}
```

## 8. 导出 API

### 7.1 导出数据

```
POST /api/export
```

**请求体**:
```json
{
  "format": "yolo",
  "dataset_name": "my_dataset",
  "split": {
    "train": 0.8,
    "val": 0.2
  },
  "classes": ["person", "radar"],
  "frame_ids": ["frame_001", "frame_002"]
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "export_path": "/exports/my_dataset_20260528.zip",
    "stats": {
      "total_images": 100,
      "train_images": 80,
      "val_images": 20,
      "total_annotations": 350
    }
  }
}
```

### 7.2 下载导出

```
GET /api/export/download/{filename}
```

**响应**: 文件下载

## 9. 训练 API

### 8.1 创建训练任务

```
POST /api/training-jobs
```

**请求体**:
```json
{
  "dataset": "my_dataset",
  "model": "yolov10n",
  "epochs": 100,
  "batch_size": 16,
  "learning_rate": 0.01,
  "image_size": 640,
  "save_period": 10
}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "job_id": "train_job_001"
  }
}
```

### 8.2 训练状态

```
GET /api/training-jobs/{job_id}
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "status": "running",
    "epoch": 25,
    "total_epochs": 100,
    "loss": 0.85,
    "map50": 0.78,
    "map50_95": 0.65,
    "learning_rate": 0.0095,
    "gpu_memory": 1024,
    "eta": "1h 30m"
  }
}
```

### 8.3 停止训练

```
POST /api/training-jobs/{job_id}/stop
```

**响应**:
```json
{
  "code": 0,
  "message": "Training stopped"
}
```

### 8.4 训练历史

```
GET /api/training-jobs
```

**响应**:
```json
{
  "code": 0,
  "data": [
    {
      "job_id": "train_job_001",
      "model": "yolov10n",
      "dataset": "my_dataset",
      "status": "completed",
      "epochs": 100,
      "final_map50": 0.82,
      "created_at": "2026-05-28T10:00:00Z",
      "completed_at": "2026-05-28T12:30:00Z"
    }
  ]
}
```

## 10. WebSocket 消息

### 9.1 连接

```
ws://localhost:8000/ws
```

### 9.2 消息格式

```typescript
// 客户端发送
interface WSRequest {
  type: 'capture' | 'inference' | 'llm';
  action: string;
  payload: any;
  requestId: string;
}

// 服务端推送
interface WSPush {
  type: 'frame' | 'detection' | 'log' | 'error' | 'train_progress';
  payload: any;
  timestamp: number;
}
```

### 9.3 订阅主题

```json
{
  "type": "subscribe",
  "channels": ["capture", "inference", "logs", "train", "system"]
}
```

### 9.4 帧推送

```json
{
  "type": "frame",
  "payload": {
    "frame_id": "frame_001",
    "image": "base64...",
    "timestamp": 1716888000
  },
  "timestamp": 1716888000
}
```

### 9.5 检测结果推送

```json
{
  "type": "detection",
  "payload": {
    "frame_id": "frame_001",
    "detections": [...],
    "inference_time": 8.5
  },
  "timestamp": 1716888000
}
```

### 9.6 系统状态推送

**触发条件**：系统状态变化时（如 FPS、GPU、显存变化）或定时推送（默认 1 秒）

```json
{
  "type": "system_status",
  "payload": {
    "fps": 144,
    "gpu_usage": 62,
    "gpu_memory_used": 4300,
    "gpu_memory_total": 8192,
    "model": "YOLOv8-Live",
    "capture_status": "running"  // "idle" | "running" | "error"
  },
  "timestamp": 1716888000
}
```

**字段说明**：
| 字段 | 类型 | 说明 |
|------|------|------|
| fps | float | 当前帧率 |
| gpu_usage | int | GPU 使用率 (%) |
| gpu_memory_used | int | 已用显存 (MB) |
| gpu_memory_total | int | 总显存 (MB) |
| model | string | 当前加载的模型名称 |
| capture_status | string | 捕获状态 |

---

## 附录 A: HTTP 状态码说明

| 状态码 | 场景 | 示例 |
|--------|------|------|
| 200 OK | 请求成功 | 获取窗口列表、获取标注 |
| 201 Created | 资源创建成功 | 保存标注、保存关键帧 |
| 400 Bad Request | 请求参数错误 | 无效的 window_id、缺失必填参数 |
| 404 Not Found | 资源不存在 | 模型不存在、标注不存在 |
| 422 Unprocessable Entity | 验证失败 | 参数类型错误、范围超限 |
| 500 Internal Server Error | 服务器内部错误 | 捕获失败、推理失败 |

---

## 附录 B: 错误响应示例

```json
// 400 Bad Request
{
  "code": 400,
  "message": "Invalid parameters",
  "details": {
    "window_id": "Window not found",
    "fps": "Must be one of: 1, 15, 30, 60"
  }
}

// 404 Not Found
{
  "code": 404,
  "message": "Model 'yolov99n' not found",
  "details": {
    "available_models": ["yolov10n", "yolov10s", "yolov10m"]
  }
}

// 500 Server Error
{
  "code": 500,
  "message": "Capture initialization failed",
  "details": "Failed to initialize DirectX capture"
}
```

---

## 附录 C: Pydantic 模型定义（参考）

### 捕获模块

```python
from pydantic import BaseModel, Field
from typing import Optional, List

class WindowInfo(BaseModel):
    id: str
    title: str
    class_name: str
    process_id: int
    rect: dict

class CaptureStartRequest(BaseModel):
    window_id: str
    fps: int = Field(default=30, ge=1, le=60)
    quality: int = Field(default=80, ge=0, le=100)
    scale: float = Field(default=1.0, ge=0.1, le=2.0)

class SaveFrameRequest(BaseModel):
    frame_data: str  # base64 encoded image
```

### 推理模块

```python
class InferenceRequest(BaseModel):
    image: str  # base64 encoded image
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)
    iou_threshold: float = Field(default=0.45, ge=0.0, le=1.0)

class Detection(BaseModel):
    id: str
    class_id: int
    class_name: str
    confidence: float
    bbox: dict
```

### 标注模块

```python
class LabelObject(BaseModel):
    id: str
    class_id: int
    class_name: str
    bbox: dict
    is_manual: bool = False
    verified: bool = False

class LabelSaveRequest(BaseModel):
    frame_id: str
    image_path: str
    width: int
    height: int
    objects: List[LabelObject]
```

---

**文档版本**: v1.2 (已应用 RESTful 优化)  
**最后更新**: 2026-05-30