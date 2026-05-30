import { create } from 'zustand'

export interface SystemStatus {
  fps: number
  gpuUsage: number
  gpuMemoryUsed: number
  gpuMemoryTotal: number
  model: string
  captureStatus: string
}

interface SystemStore {
  status: SystemStatus
  isConnected: boolean
  setSystemStatus: (status: Partial<SystemStatus>) => void
  setConnected: (connected: boolean) => void
}

const defaultStatus: SystemStatus = {
  fps: 0,
  gpuUsage: 0,
  gpuMemoryUsed: 0,
  gpuMemoryTotal: 0,
  model: '未加载',
  captureStatus: 'idle',
}

export const useSystemStore = create<SystemStore>((set) => ({
  status: defaultStatus,
  isConnected: false,
  setSystemStatus: (status) => set((state) => ({
    status: { ...state.status, ...status }
  })),
  setConnected: (isConnected) => set({ isConnected }),
}))