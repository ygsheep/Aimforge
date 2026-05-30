import { apiGet, apiPost, apiDelete } from '../api/client'

// ===========================================
// 类型定义 (对应 API 文档 v1.2)
// ===========================================

export interface WindowInfo {
  id: string
  title: string
  class_name: string
  process_id: number
  rect: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface CaptureStartRequest {
  window_id: string
  fps?: number       // 默认 30, 可选 1/15/30/60
  quality?: number   // 默认 80, 0-100
  scale?: number     // 默认 1.0, 0.1-2.0
}

export interface CaptureSession {
  id: string
  window_id: string
  fps: number
  quality: number
  scale: number
  status: 'running' | 'stopped' | 'error'
  created_at: string
}

export interface CaptureStatus {
  status: 'running' | 'stopped' | 'idle'
  session_id?: string
  window_id?: string
  fps?: number
  frame_count?: number
}

export interface FrameSaveRequest {
  frame_data: string  // base64 encoded image
}

export interface FrameSaveResponse {
  frame_id: string
  image_path: string
}

// ===========================================
// API 函数
// ===========================================

export interface CaptureStartResponse {
  session_id: string
}

export const captureApi = {
  /** 获取窗口列表 */
  async listWindows(): Promise<WindowInfo[]> {
    return apiGet<WindowInfo[]>('/api/capture/windows')
  },

  /** 创建捕获会话 */
  async startCapture(request: CaptureStartRequest): Promise<CaptureStartResponse> {
    return apiPost<CaptureStartResponse>('/api/captures', request)
  },

  /** 停止捕获会话 */
  async stopCapture(sessionId: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/api/captures/${sessionId}`)
  },

  /** 获取当前捕获状态 (GET /api/captures/active) */
  async getStatus(): Promise<CaptureStatus> {
    try {
      return await apiGet<CaptureStatus>('/api/captures/active')
    } catch {
      // 返回空闲状态
      return { status: 'idle' }
    }
  },

  /** 保存关键帧 */
  async saveFrame(frameData: string): Promise<FrameSaveResponse> {
    return apiPost<FrameSaveResponse>('/api/frames', { frame_data: frameData })
  },

  /** 获取捕获会话列表 */
  async listSessions(): Promise<CaptureSession[]> {
    return apiGet<CaptureSession[]>('/api/captures')
  },

  /** 获取特定捕获会话 */
  async getSession(sessionId: string): Promise<CaptureSession> {
    return apiGet<CaptureSession>(`/api/captures/${sessionId}`)
  },
}