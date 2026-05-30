// 底部状态栏组件 - 全局

import { useState } from 'react'
import { LogViewerPanel } from '../LogViewerModal/LogViewerModal'
import { useSystemStore } from '../../stores/systemStore'

export function StatusBar() {
  const [logViewerOpen, setLogViewerOpen] = useState(false)
  const { status, isConnected } = useSystemStore()

  // 格式化显存显示
  const formatMemory = (mb: number) => {
    if (mb >= 1024) {
      return `${(mb / 1024).toFixed(1)}GB`
    }
    return `${mb}MB`
  }

  // 获取捕获状态显示文本
  const getCaptureStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      idle: '空闲',
      capturing: '采集中',
      paused: '已暂停',
      error: '错误',
    }
    return statusMap[status] || status
  }

  // 连接状态指示器颜色
  const connectionColor = isConnected ? 'bg-emerald-500' : 'bg-red-500'

  return (
    <>
      <footer className="h-8 bg-[#1c1c1a] border-t border-[#3D3B39] flex items-center justify-between px-4 text-[11px] font-mono text-[#A39E9A]">
        {/* 左侧状态 */}
        <div className="flex items-center gap-4">
          {/* 系统状态 - 连接指示器 */}
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${connectionColor} ${isConnected ? 'animate-pulse' : ''}`}></span>
            <span>{isConnected ? '已连接' : '未连接'}</span>
          </div>

          {/* FPS */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">speed</span>
            <span>{status.fps} FPS</span>
          </div>

          {/* GPU 使用率 */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">memory</span>
            <span>GPU: {status.gpuUsage}%</span>
          </div>

          {/* 显存使用 */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">storage</span>
            <span>显存: {formatMemory(status.gpuMemoryUsed)} / {formatMemory(status.gpuMemoryTotal)}</span>
          </div>

          {/* 当前模型 */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">model_training</span>
            <span className="text-[#d97757]">模型: {status.model || '未加载'}</span>
          </div>

          {/* 捕获状态 */}
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">videocam</span>
            <span>采集: {getCaptureStatusText(status.captureStatus)}</span>
          </div>
        </div>

        {/* 右侧操作 */}
        <div className="flex items-center gap-3">
          <a href="#" className="flex items-center gap-1 hover:text-[#E8E6E3] transition-colors">
            <span className="material-symbols-outlined text-[14px]">settings</span>
            <span>设置</span>
          </a>
          <a href="#" className="flex items-center gap-1 hover:text-[#E8E6E3] transition-colors">
            <span className="material-symbols-outlined text-[14px]">help</span>
            <span>支持</span>
          </a>
          <span className="opacity-20">|</span>
          <a href="#" className="hover:text-[#E8E6E3] transition-colors">文档</a>
          <button
            onClick={() => setLogViewerOpen(true)}
            className="flex items-center gap-1 hover:text-[#E8E6E3] transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">receipt_long</span>
            <span>日志</span>
          </button>
          <a href="#" className="hover:text-[#E8E6E3] transition-colors">接口</a>
        </div>
      </footer>

      {/* 日志查看器面板 */}
      <LogViewerPanel
        isOpen={logViewerOpen}
        onClose={() => setLogViewerOpen(false)}
      />
    </>
  )
}

export default StatusBar