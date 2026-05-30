import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

/** 二进制帧数据 */
export interface BinaryFrameData {
  frameId: string
  timestamp: number
  data: Uint8Array
}

/** 帧元数据 */
export interface FrameMetadata {
  type: 'frame'
  frame_id: string
  timestamp: number
}

// 将 Uint8Array 转换为 Base64 字符串
const uint8ArrayToBase64 = (bytes: Uint8Array): string => {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

// 将 Base64 字符串转换回 Uint8Array
const base64ToUint8Array = (base64: string): Uint8Array => {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

// 存储用的帧数据（data 为 Base64 字符串）
interface StoredFrameData {
  frameId: string
  timestamp: number
  data: string  // Base64 字符串
}

interface CaptureState {
  isCapturing: boolean
  fps: number
  currentWindow: string | null
  frameCount: number
  latestBinaryFrame: BinaryFrameData | null  // 最新二进制帧
  frameHistory: BinaryFrameData[]  // 历史帧队列（最多10帧）
  selectedFrameId: string | null  // 当前选中的帧 ID
  isPreviewModalOpen: boolean  // 是否显示预览弹窗
  setCapturing: (capturing: boolean) => void
  setFps: (fps: number) => void
  setCurrentWindow: (windowId: string | null) => void
  incrementFrameCount: () => void
  setLatestBinaryFrame: (frame: BinaryFrameData) => void
  addFrameToHistory: (frame: BinaryFrameData) => void
  clearFrameHistory: () => void
  setSelectedFrameId: (frameId: string | null) => void
  setPreviewModalOpen: (open: boolean) => void
}

const MAX_HISTORY_FRAMES = 10

// 从 storage 恢复帧数据
const restoreFrameHistory = (): BinaryFrameData[] => {
  try {
    const stored = localStorage.getItem('capture-frame-history')
    if (!stored) return []

    const parsed: StoredFrameData[] = JSON.parse(stored)
    return parsed.map((frame) => ({
      frameId: frame.frameId,
      timestamp: frame.timestamp,
      data: base64ToUint8Array(frame.data),
    }))
  } catch (e) {
    console.error('恢复帧历史失败:', e)
    return []
  }
}

// 保存帧数据到 storage
const saveFrameHistory = (frames: BinaryFrameData[]) => {
  try {
    const toStore: StoredFrameData[] = frames.map((frame) => ({
      frameId: frame.frameId,
      timestamp: frame.timestamp,
      data: uint8ArrayToBase64(frame.data),
    }))
    localStorage.setItem('capture-frame-history', JSON.stringify(toStore))
  } catch (e) {
    console.error('保存帧历史失败:', e)
  }
}

export const useCaptureStore = create<CaptureState>()(
  persist(
    (set, get) => {
      // 初始化时从 storage 恢复帧数据
      const restoredHistory = restoreFrameHistory()
      const restoredLatestFrame = restoredHistory.length > 0 ? restoredHistory[0] : null

      return {
        isCapturing: false,
        fps: 30,
        currentWindow: null,
        frameCount: 0,
        latestBinaryFrame: restoredLatestFrame, // 从 storage 恢复最新帧
        frameHistory: restoredHistory, // 从 storage 恢复
        selectedFrameId: null,
        isPreviewModalOpen: false,
        setCapturing: (isCapturing) => set({ isCapturing }),
        setFps: (fps) => set({ fps }),
        setCurrentWindow: (currentWindow) => set({ currentWindow }),
        incrementFrameCount: () => set((state) => ({ frameCount: state.frameCount + 1 })),
        setLatestBinaryFrame: (frame) => set({ latestBinaryFrame: frame }),
        addFrameToHistory: (frame) => {
          const state = get()
          const newHistory = [frame, ...state.frameHistory].slice(0, MAX_HISTORY_FRAMES)
          saveFrameHistory(newHistory) // 保存到 localStorage
          set({ frameHistory: newHistory, latestBinaryFrame: frame })
        },
        clearFrameHistory: () => {
          localStorage.removeItem('capture-frame-history')
          set({ frameHistory: [], latestBinaryFrame: null, selectedFrameId: null })
        },
        setSelectedFrameId: (frameId) => set({ selectedFrameId: frameId }),
        setPreviewModalOpen: (open) => set({ isPreviewModalOpen: open }),
      }
    },
    {
      name: 'capture-storage',
      storage: createJSONStorage(() => localStorage),
      // 只持久化部分状态，不持久化二进制帧数据（太大）
      partialize: (state) => ({
        fps: state.fps,
        currentWindow: state.currentWindow,
      }),
    }
  )
)

// 保留旧名称的导出以兼容旧代码
export const captureStore = {
  getState: () => useCaptureStore.getState(),
  setState: useCaptureStore.setState,
}