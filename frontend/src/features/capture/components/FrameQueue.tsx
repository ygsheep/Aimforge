// 帧队列组件 - 右侧已捕获帧列表（显示最后10帧）
// 使用 LazyImage 组件的 Canvas 模式高性能渲染二进制帧

import { useMemo } from 'react'
import { useCaptureStore, BinaryFrameData } from '../../../stores/captureStore'
import { LazyImage } from '../../../components/LazyImage'

// 历史帧数据
interface FrameItem {
  id: string
  timestamp: string
  name: string
  data: Uint8Array
  status: 'ready' | 'pending' | 'labeled'
}

export function FrameQueue() {
  const { frameHistory, selectedFrameId, setSelectedFrameId, isCapturing } = useCaptureStore()

  // 使用 useMemo 避免重复计算，同时只保留必要的引用
  const frames: FrameItem[] = useMemo(() =>
    frameHistory.map((frame: BinaryFrameData) => ({
      id: frame.frameId,
      timestamp: new Date(frame.timestamp).toLocaleTimeString(),
      name: `FRM_${String(frame.frameId).slice(-4)}`,
      data: frame.data,
      status: 'pending' as const,
    })),
    [frameHistory]
  )

  // 选择帧处理
  const handleFrameClick = (frameId: string) => {
    setSelectedFrameId(frameId === selectedFrameId ? null : frameId)
  }

  // 标注按钮点击
  const handleLabelClick = (e: React.MouseEvent, frameId: string) => {
    e.stopPropagation()
    console.log('标注帧:', frameId)
    // TODO: 打开标注弹窗
  }

  const getStatusIcon = (status: FrameItem['status']) => {
    switch (status) {
      case 'labeled':
        return <span className="material-symbols-outlined text-[12px] text-[#61dac1]">check_circle</span>
      case 'pending':
        return <span className="material-symbols-outlined text-[12px] text-[#A39E9A]">lock_clock</span>
      default:
        return null
    }
  }

  // 录制中禁用标注
  const isLabelDisabled = isCapturing

  return (
    <aside className="w-[180px] min-h-[200px] bg-[#1c1c1a] flex flex-col rounded-lg border border-[#3D3B39]">
      {/* 头部 */}
      <div className="h-8 px-2 border-b border-[#3D3B39] flex items-center justify-between bg-[#20201e] rounded-t-lg shrink-0">
        <span className="text-[10px] text-[#e5e2df] uppercase tracking-wider font-medium">
          已捕获队列
        </span>
        <span className="text-[9px] bg-[#363432] px-1.5 rounded font-mono">
          {frames.length} 帧
        </span>
      </div>

      {/* 帧列表 - 可滚动区域 */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar p-2 flex flex-col gap-2 min-h-0">
        {frames.map((frame) => (
          <div
            key={frame.id}
            onClick={() => handleFrameClick(frame.id)}
            className={`bg-[#20201e] border rounded-md overflow-hidden flex flex-col cursor-pointer transition-all shrink-0 ${
              selectedFrameId === frame.id
                ? 'border-[#d97757] ring-1 ring-[#d97757]/30'
                : 'border-[#3D3B39] hover:border-[#d97757]/50'
            }`}
          >
            {/* 缩略图区域 - 固定高度 */}
            <div className="h-24 bg-black relative">
              <LazyImage
                key={frame.id}
                binaryData={frame.data}
                className="w-full h-full"
                alt={frame.name}
              />
              <div className="absolute top-1 right-1 bg-black/70 px-1 py-0.5 rounded text-[8px] font-mono text-[#A39E9A]">
                {frame.timestamp}
              </div>
              {/* 选中指示器 */}
              {selectedFrameId === frame.id && (
                <div className="absolute inset-0 border-2 border-[#d97757] rounded pointer-events-none" />
              )}
              {/* 录制中指示 */}
              {isCapturing && frame.id === frames[0]?.id && (
                <div className="absolute bottom-1 left-1 bg-[#d97757] px-1.5 py-0.5 rounded text-[8px] font-medium text-white flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                  LIVE
                </div>
              )}
            </div>

            {/* 信息区域 */}
            <div className="p-1.5 flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-[#A39E9A] font-mono truncate">
                  {frame.name}
                </span>
                {getStatusIcon(frame.status)}
              </div>

              {/* 标注按钮 - 录制时禁用 */}
              <button
                onClick={(e) => handleLabelClick(e, frame.id)}
                disabled={isLabelDisabled}
                className={`w-full text-[9px] py-1 rounded flex items-center justify-center gap-1 transition-colors ${
                  isLabelDisabled
                    ? 'bg-[#363432]/30 text-[#55433d] cursor-not-allowed'
                    : 'bg-[#363432] text-[#e5e2df] hover:bg-[#d97757] hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[12px]">brush</span>
                标注
              </button>
            </div>
          </div>
        ))}

        {/* 空状态 */}
        {frames.length === 0 && (
          <div className="flex-1 flex items-center justify-center min-h-[100px]">
            <div className="text-center">
              <span className="material-symbols-outlined text-[32px] text-[#55433d]">
                photo_library
              </span>
              <p className="mt-2 text-[10px] text-[#55433d]">
                暂无捕获帧
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 底部操作按钮 */}
      <div className="p-2 border-t border-[#3D3B39] bg-[#20201e] flex flex-col gap-1.5 rounded-b-lg shrink-0">
        <button className="w-full border border-[#3D3B39] text-[#A39E9A] text-[10px] py-1.5 rounded hover:bg-[#363432] transition-colors">
          清空队列
        </button>
        <button className="w-full bg-[#3c4a5e] text-[#d5e3fc] text-[10px] py-1.5 rounded hover:opacity-90">
          导出全部
        </button>
      </div>
    </aside>
  )
}

export default FrameQueue