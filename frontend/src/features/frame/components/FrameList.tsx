// Frame 列表组件

import { useFrameStore } from '../stores'
import { ChevronLeft, ChevronRight, Play, Image } from 'lucide-react'

export function FrameList() {
  const frames = useFrameStore((s) => s.frames)
  const selectedFrameId = useFrameStore((s) => s.selectedFrameId)
  const selectFrame = useFrameStore((s) => s.selectFrame)

  const currentIndex = frames.findIndex((f) => f.id === selectedFrameId)

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* 帧历史标题栏 */}
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h3 className="font-headline text-headline-md text-on-surface">帧历史</h3>
        <div className="flex items-center gap-1">
          <span className="text-body-xs text-on-surface-muted font-mono">
            {frames.length > 0 ? `${currentIndex + 1}/${frames.length}` : '0/0'}
          </span>
        </div>
      </div>

      {/* 帧缩略图列表 */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {frames.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-on-surface-muted">
            <Image size={32} className="mb-2 opacity-50" />
            <p className="text-body-sm">暂无帧数据</p>
            <p className="text-body-xs">开始捕获以采集帧</p>
          </div>
        ) : (
          frames.map((frame) => (
            <button
              key={frame.id}
              className={`w-full flex items-center gap-2 p-2 rounded-sm transition-colors text-left ${
                selectedFrameId === frame.id
                  ? 'bg-surface-tertiary border-l-2 border-primary'
                  : 'hover:bg-surface-tertiary'
              }`}
              onClick={() => selectFrame(frame.id)}
            >
              {/* 缩略图 */}
              <div className="w-16 h-9 bg-surface-container-lowest rounded-sm flex-shrink-0 flex items-center justify-center overflow-hidden">
                {frame.thumbnailUrl ? (
                  <img
                    src={frame.thumbnailUrl}
                    alt={`帧 ${frame.index}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Image size={16} className="text-on-surface-muted" />
                )}
              </div>

              {/* 帧信息 */}
              <div className="flex-1 min-w-0">
                <p className="text-body-xs text-on-surface font-mono">#{frame.index}</p>
                <p className="text-body-xs text-on-surface-muted">
                  {frame.annotations?.length || 0} 个标注
                </p>
              </div>
            </button>
          ))
        )}
      </div>

      {/* 播放控制栏 */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center justify-center gap-2">
          <button
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors disabled:opacity-50"
            disabled={currentIndex <= 0}
            onClick={() => {
              if (currentIndex > 0) {
                selectFrame(frames[currentIndex - 1].id)
              }
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors"
          >
            <Play size={18} />
          </button>
          <button
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors disabled:opacity-50"
            disabled={currentIndex >= frames.length - 1}
            onClick={() => {
              if (currentIndex < frames.length - 1) {
                selectFrame(frames[currentIndex + 1].id)
              }
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default FrameList