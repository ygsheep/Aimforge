export interface WindowInfo {
  id: string
  title: string
  processName: string
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface CaptureFrame {
  id: string
  timestamp: number
  imageData: string
  width: number
  height: number
}

export interface CaptureConfig {
  windowId: string
  fps: 1 | 30 | 60
}