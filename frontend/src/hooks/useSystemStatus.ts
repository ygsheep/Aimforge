/** 系统状态 WebSocket Hook */
import { useEffect } from 'react'
import { useWS, WSPush } from './useWS'
import { useSystemStore, SystemStatus } from '../stores/systemStore'

/** 后端返回的系统状态格式 */
interface BackendSystemStatus {
  fps: number
  gpu_usage: number
  gpu_memory_used: number
  gpu_memory_total: number
  model: string
  capture_status: string
}

interface UseSystemStatusOptions {
  /** 是否自动连接 */
  autoConnect?: boolean
}

export function useSystemStatus(options: UseSystemStatusOptions = {}) {
  const { autoConnect = true } = options

  const { setSystemStatus, setConnected } = useSystemStore()

  const { subscribe, unsubscribe, isConnected, lastJson } = useWS({
    path: '/ws',
    subscribeChannels: autoConnect ? ['system'] : [],
    autoConnect,
    onMessage: (data: WSPush) => {
      if (data.type === 'system_status') {
        const payload = data.payload as BackendSystemStatus
        setSystemStatus({
          fps: payload.fps,
          gpuUsage: payload.gpu_usage,
          gpuMemoryUsed: payload.gpu_memory_used,
          gpuMemoryTotal: payload.gpu_memory_total,
          model: payload.model,
          captureStatus: payload.capture_status,
        })
      }
    },
    onReadyStateChange: (state) => {
      setConnected(state === 3) // ReadyState.OPEN === 3
    },
  })

  // 同步连接状态
  useEffect(() => {
    setConnected(isConnected)
  }, [isConnected, setConnected])

  return {
    subscribe,
    unsubscribe,
    isConnected,
  }
}

export default useSystemStatus