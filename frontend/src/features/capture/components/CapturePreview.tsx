// 捕获预览组件 - 使用 Canvas 高性能渲染
// 支持选中帧显示、录制中预览弹窗、鼠标滚轮缩放

import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { useCaptureStore, BinaryFrameData } from '../../../stores/captureStore'

// 帧预览弹窗组件
function FramePreviewModal({
  frame,
  onClose,
}: {
  frame: BinaryFrameData
  onClose: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageBitmapRef = useRef<ImageBitmap | null>(null)

  useEffect(() => {
    const data = frame.data
    const canvas = canvasRef.current
    if (!data || !canvas) return

    const render = async () => {
      try {
        if (imageBitmapRef.current) {
          imageBitmapRef.current.close()
          imageBitmapRef.current = null
        }

        const blob = new Blob([data], { type: 'image/jpeg' })
        const imageBitmap = await createImageBitmap(blob)
        imageBitmapRef.current = imageBitmap

        canvas.width = imageBitmap.width
        canvas.height = imageBitmap.height

        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(imageBitmap, 0, 0)
        }
      } catch (e) {
        console.error('Canvas render error:', e)
      }
    }

    render()

    return () => {
      if (imageBitmapRef.current) {
        imageBitmapRef.current.close()
        imageBitmapRef.current = null
      }
    }
  }, [frame.data])

  // 阻止点击冒泡
  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-w-[90vw] max-h-[90vh] bg-[#1c1c1a] border border-[#3D3B39] rounded-lg overflow-hidden"
        onClick={handleContentClick}
      >
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-10 w-8 h-8 bg-[#363432]/80 hover:bg-[#d97757] rounded-full flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-[18px] text-white">close</span>
        </button>

        {/* 帧信息 */}
        <div className="absolute top-2 left-2 z-10 bg-[#363432]/80 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-mono text-[#A39E9A]">
          {frame.frameId} | {new Date(frame.timestamp).toLocaleTimeString()}
        </div>

        {/* Canvas 渲染 */}
        <canvas
          ref={canvasRef}
          className="max-w-[90vw] max-h-[80vh] object-contain"
        />

        {/* 底部操作栏 */}
        <div className="absolute bottom-0 left-0 right-0 bg-[#20201e]/90 backdrop-blur-sm p-2 flex justify-center gap-2">
          <button className="flex items-center gap-1.5 bg-[#d97757] text-white px-4 py-1.5 rounded-full hover:opacity-90 transition-all text-[10px]">
            <span className="material-symbols-outlined text-[14px]">brush</span>
            标注
          </button>
          <button className="flex items-center gap-1.5 bg-[#363432] text-[#e5e2df] border border-[#3D3B39] px-4 py-1.5 rounded-full hover:bg-[#3c4a5e] transition-all text-[10px]">
            <span className="material-symbols-outlined text-[14px]">download</span>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

export function CapturePreview() {
  const { isCapturing, latestBinaryFrame, frameCount, frameHistory, selectedFrameId, setSelectedFrameId } = useCaptureStore()
  const [opacity, setOpacity] = useState(0.6)
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageBitmapRef = useRef<ImageBitmap | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const lastMousePos = useRef({ x: 0, y: 0 })

  // 获取当前要显示的帧：优先显示选中的帧，否则显示最新帧
  const displayFrame = useMemo(() => {
    if (selectedFrameId) {
      return frameHistory.find(f => f.frameId === selectedFrameId) || latestBinaryFrame
    }
    return latestBinaryFrame
  }, [selectedFrameId, frameHistory, latestBinaryFrame])

  // 模拟画面闪烁效果（仅在无帧数据时）
  useEffect(() => {
    if (isCapturing && !displayFrame) {
      const interval = setInterval(() => {
        setOpacity(Math.random() * 0.05 + 0.8)
      }, 150)
      return () => clearInterval(interval)
    } else {
      setOpacity(1)
    }
  }, [isCapturing, displayFrame])

  // 使用 Canvas 直接绘制二进制数据（高性能）
  useEffect(() => {
    const data = displayFrame?.data
    const frameId = displayFrame?.frameId
    const canvas = canvasRef.current

    if (!data || !canvas) return

    const render = async () => {
      try {
        // 关闭旧的 ImageBitmap 释放内存
        if (imageBitmapRef.current) {
          imageBitmapRef.current.close()
          imageBitmapRef.current = null
        }
        // 直接从 Uint8Array 创建 Blob
        const blob = new Blob([data], { type: 'image/jpeg' })
        // 使用 createImageBitmap（比 Image() 更快）
        const imageBitmap = await createImageBitmap(blob)
        imageBitmapRef.current = imageBitmap

        // 设置 canvas 尺寸并绘制
        canvas.width = imageBitmap.width
        canvas.height = imageBitmap.height

        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(imageBitmap, 0, 0)
        }
      } catch (e) {
        console.error('Canvas render error:', e)
      }
    }

    render()

    // 清理函数
    return () => {
      if (imageBitmapRef.current) {
        imageBitmapRef.current.close()
        imageBitmapRef.current = null
      }
    }
  }, [displayFrame?.frameId]) // 依赖 frameId 变化

  // 滚轮缩放
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    setScale((prev) => Math.min(Math.max(prev + delta, 0.1), 5))
  }, [])

  // 鼠标拖拽平移
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 && scale > 1) {
      setIsPanning(true)
      lastMousePos.current = { x: e.clientX, y: e.clientY }
    }
  }, [scale])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return
    const dx = e.clientX - lastMousePos.current.x
    const dy = e.clientY - lastMousePos.current.y
    setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
    lastMousePos.current = { x: e.clientX, y: e.clientY }
  }, [isPanning])

  const handleMouseUp = useCallback(() => {
    setIsPanning(false)
  }, [])

  // 双击重置
  const handleDoubleClick = useCallback(() => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }, [])

  // 点击空白区域取消选中
  const handleBackgroundClick = () => {
    if (selectedFrameId) {
      setSelectedFrameId(null)
    }
  }

  // 录制中弹窗预览
  const [showLivePreview, setShowLivePreview] = useState(false)

  return (
    <>
      <section
        className="flex-1 relative bg-[#0e0e0d] rounded-lg border border-[#3D3B39] overflow-hidden group"
        onClick={handleBackgroundClick}
      >
        {/* 预览区域 - 支持滚轮缩放和拖拽 */}
        <div
          ref={containerRef}
          className="absolute inset-0 flex items-center justify-center p-2 overflow-hidden"
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onDoubleClick={handleDoubleClick}
          style={{ cursor: isPanning ? 'grabbing' : scale > 1 ? 'grab' : 'default' }}
        >
          <div className="relative w-full h-full border border-[#3D3B39]/50 rounded overflow-hidden bg-black flex items-center justify-center">
            {displayFrame ? (
              // Canvas 渲染（高性能）- 支持缩放和平移
              <div
                className="transition-transform duration-100"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                  transformOrigin: 'center center',
                }}
              >
                <canvas
                  ref={canvasRef}
                  className="object-contain"
                  style={{ imageRendering: 'auto', maxWidth: 'none' }}
                />
              </div>
            ) : (
              // 模拟游戏画面（无帧数据时）
              <div
                className="w-full h-full object-cover transition-opacity duration-150"
                style={{ opacity }}
              >
                <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                  <div className="text-center">
                    <span className="material-symbols-outlined text-[48px] text-[#3D3B39]">
                      sports_esports
                    </span>
                    <p className="mt-1 text-[#3D3B39] text-[11px]">
                      {isCapturing ? '等待帧数据...' : '选择窗口开始捕获'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {/* 技术叠加层 */}
            <div className="absolute inset-0 pointer-events-none border border-[#d97757]/20">
              {/* 左上角状态 */}
              <div className="absolute top-2 left-2 flex flex-col gap-0.5">
                <div className="bg-[#363432]/80 backdrop-blur-sm px-1.5 py-0.5 border border-[#3D3B39] rounded text-[9px] font-mono">
                  {isCapturing ? (
                    <span className="text-[#d97757]">● 录制中</span>
                  ) : (
                    <span className="text-[#A39E9A]">○ 就绪</span>
                  )}{' '}
                  {displayFrame && (
                    <span className="text-[#A39E9A]">
                      {new Date(displayFrame.timestamp).toLocaleTimeString()}
                    </span>
                  )}
                </div>
                <div className="bg-[#363432]/80 backdrop-blur-sm px-1.5 py-0.5 border border-[#3D3B39] rounded text-[9px] font-mono text-[#A39E9A]">
                  {displayFrame?.frameId ? String(displayFrame.frameId).slice(-8) : '1920 x 1080'} | 帧: {frameCount}
                </div>
                {/* 选中状态提示 */}
                {selectedFrameId && !isCapturing && (
                  <div className="bg-[#d97757]/20 backdrop-blur-sm px-1.5 py-0.5 border border-[#d97757] rounded text-[9px] font-mono text-[#d97757]">
                    已选中帧: {selectedFrameId}
                  </div>
                )}
                {/* 缩放提示 */}
                {scale !== 1 && (
                  <div className="bg-[#363432]/80 backdrop-blur-sm px-1.5 py-0.5 border border-[#3D3B39] rounded text-[9px] font-mono text-[#A39E9A]">
                    缩放: {Math.round(scale * 100)}% | 双击重置
                  </div>
                )}
              </div>

              {/* 录制中预览按钮 */}
              {isCapturing && (
                <div className="absolute top-2 right-2 pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowLivePreview(true)
                    }}
                    className="bg-[#d97757]/20 hover:bg-[#d97757]/40 border border-[#d97757] px-2 py-1 rounded text-[9px] font-mono text-[#d97757] flex items-center gap-1 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[12px]">fullscreen</span>
                    预览
                  </button>
                </div>
              )}

              {/* 右下角追踪状态 */}
              <div className="absolute bottom-2 right-2 bg-[#363432]/80 backdrop-blur-sm px-1.5 py-0.5 border border-[#3D3B39] rounded text-[9px] font-mono text-[#A39E9A]">
                {isCapturing ? 'YOLOv8 追踪中...' : '○ 就绪'}
              </div>
            </div>
          </div>
        </div>

        {/* 底部保存按钮 (悬停显示) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button className="flex items-center gap-1.5 bg-[#363432]/90 backdrop-blur-md border border-[#d97757] text-[#d97757] px-3 py-1.5 rounded-full hover:bg-[#d97757] hover:text-white transition-all duration-300 text-[10px]">
            <span className="material-symbols-outlined text-[14px]">save</span>
            <span className="font-medium">保存到数据集</span>
          </button>
        </div>
      </section>

      {/* 录制中弹窗预览 */}
      {showLivePreview && latestBinaryFrame && (
        <FramePreviewModal
          frame={latestBinaryFrame}
          onClose={() => setShowLivePreview(false)}
        />
      )}
    </>
  )
}

export default CapturePreview