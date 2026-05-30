// 数据采集页面 - 屏幕捕获与数据采集功能

import { useState, useRef, useEffect } from 'react'
import { useCaptureStore } from '../../stores/captureStore'
import { CaptureControls } from './components/CaptureControls'
import { CapturePreview } from './components/CapturePreview'
import { FrameQueue } from './components/FrameQueue'

export function CapturePage() {
  useCaptureStore()

  // 右侧面板宽度控制
  const [rightPanelWidth, setRightPanelWidth] = useState(200)
  const [isResizing, setIsResizing] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // 开始拖拽
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }

  // 拖拽中
  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const containerRect = containerRef.current.getBoundingClientRect()
      const newWidth = containerRect.right - e.clientX
      // 限制最小和最大宽度
      setRightPanelWidth(Math.min(Math.max(newWidth, 150), 400))
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  return (
    <div ref={containerRef} className="flex w-full h-full p-2 gap-0 group">
      {/* 左侧主区域 */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        {/* 顶部控制栏 */}
        <CaptureControls />

        {/* 中央预览区域 */}
        <CapturePreview />
      </div>

      {/* 右侧帧队列 - 可调宽度 */}
      <div
        className="relative shrink-0"
        style={{ width: rightPanelWidth }}
      >
        {/* 拖拽分隔条 */}
        <div
          className={`absolute left-0 top-0 bottom-0 w-1 cursor-col-resize transition-colors z-10 ${
            isResizing
              ? 'bg-[#d97757]'
              : 'hover:bg-[#d97757]/50 bg-transparent'
          }`}
          onMouseDown={handleMouseDown}
        >
          {/* 悬浮指示器 */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-8 rounded-full transition-opacity ${
            isResizing ? 'bg-[#d97757]' : 'bg-[#3D3B39] opacity-0 group-hover:opacity-100'
          }`} />
        </div>

        {/* 右侧面板内容 */}
        <div className={`h-full transition-opacity ${isResizing ? 'opacity-50' : ''}`}>
          <FrameQueue />
        </div>
      </div>
    </div>
  )
}

export default CapturePage