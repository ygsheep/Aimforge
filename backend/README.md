# AimForge - Screen Capture & AI Annotation Tool

## Project Structure

```
AimForge/
├── frontend/                    # Tauri + React Frontend
│   └── src/
│
├── backend/                     # FastAPI Backend
│   ├── app/
│   │   ├── api/                 # API Routes
│   │   │   ├── capture.py
│   │   │   ├── inference.py
│   │   │   ├── label.py
│   │   │   ├── model.py
│   │   │   ├── train.py
│   │   │   ├── export.py
│   │   │   └── __init__.py
│   │   │
│   │   ├── core/                # Core Modules
│   │   │   ├── config.py
│   │   │   ├── websocket.py
│   │   │   ├── logger.py
│   │   │   └── __init__.py
│   │   │
│   │   ├── services/            # Business Services
│   │   │   ├── capture_service.py
│   │   │   ├── inference_service.py
│   │   │   ├── label_service.py
│   │   │   ├── model_service.py
│   │   │   ├── train_service.py
│   │   │   └── __init__.py
│   │   │
│   │   ├── wrappers/            # C++ Bindings (pybind11)
│   │   │   ├── __init__.py
│   │   │   └── placeholder.py
│   │   │
│   │   └── models/              # Pydantic Models
│   │       ├── capture.py
│   │       ├── inference.py
│   │       ├── label.py
│   │       └── __init__.py
│   │
│   ├── main.py                  # Entry Point
│   └── requirements.txt
│
├── src/                         # C++ Core Modules
│   ├── capture/                 # Screen Capture
│   ├── inference/               # TensorRT Inference
│   └── train/                   # Training Module
│
├── models/                      # Model Storage
├── datasets/                    # Datasets
└── scripts/                     # Build Scripts
```

## Quick Start

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Build C++ Module

```bash
cd src
mkdir -p build && cd build
cmake .. -DCMAKE_BUILD_TYPE=Release
cmake --build . --config Release
```

## Tech Stack

- **Frontend**: Tauri + React + TypeScript
- **Backend**: FastAPI + Python 3.10+
- **Core**: C++ + CUDA + TensorRT
- **Capture**: Windows Graphics Capture (WGC) API
- **ML**: YOLOv10 + TensorRT