// 布局组件 - 应用主容器

import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { LeftSidebar } from './LeftSidebar'
import { StatusBar } from '../StatusBar'
import { useWS } from '../../hooks/useWS'
import { useSystemStore } from '../../stores/systemStore'
import { logger } from '../../utils/logger'

export function AppLayout() {
  // 启动时连接 WebSocket 并订阅频道 (全局)
  const { isConnected } = useWS({
    path: '/ws',
    subscribeChannels: ['capture', 'inference', 'logs', 'train', 'system'],
    onMessage: (data) => {
      // 处理订阅确认
      if (data.type === 'event') {
        logger.info('[AppLayout] 订阅确认:', data.payload)
      }

      // 处理 system_status 消息
      if (data.type === 'system_status' && data.payload) {
        const payload = data.payload as any
        useSystemStore.getState().setSystemStatus({
          fps: payload.fps ?? 0,
          gpuUsage: payload.gpu_usage ?? 0,
          gpuMemoryUsed: payload.gpu_memory_used ?? 0,
          gpuMemoryTotal: payload.gpu_memory_total ?? 0,
          model: payload.model ?? '',
          captureStatus: payload.capture_status ?? 'idle',
        })
      }
    },
  })

  // 更新全局连接状态 (使用 useEffect 避免渲染时更新)
  useEffect(() => {
    useSystemStore.getState().setConnected(isConnected)
  }, [isConnected])

  return (
    <div className="h-screen w-screen flex flex-col bg-surface overflow-hidden">
      {/* 主内容区 - 双栏布局 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧导航 */}
        <LeftSidebar />

        {/* 中间 - 页面内容 */}
        <main className="flex-1 bg-surface-dim flex items-center justify-center overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* 底部状态栏 */}
      <StatusBar />
    </div>
  )
}

export default AppLayout