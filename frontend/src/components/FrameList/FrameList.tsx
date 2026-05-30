import { ChevronLeft, ChevronRight, Play, Pause, Image } from 'lucide-react'

export interface FrameItem {
  id: string
  index: number
  thumbnail?: string
  timestamp: number
  annotationCount: number
}

interface FrameListProps {
  frames?: FrameItem[]
  currentFrameIndex?: number
  onSelectFrame?: (index: number) => void
  isPlaying?: boolean
  onPlayToggle?: () => void
}

export function FrameList({
  frames = [],
  currentFrameIndex = 0,
  onSelectFrame = () => {},
  isPlaying = false,
  onPlayToggle = () => {},
}: FrameListProps) {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* 帧历史标题栏 */}
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h3 className="font-headline text-headline-md text-on-surface">帧历史</h3>
        <div className="flex items-center gap-1">
          <span className="text-body-xs text-on-surface-muted font-mono">
            {frames.length > 0 ? `${currentFrameIndex + 1}/${frames.length}` : '0/0'}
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
          frames.map((frame, idx) => (
            <button
              key={frame.id}
              className={`w-full flex items-center gap-2 p-2 rounded-sm transition-colors text-left ${
                currentFrameIndex === idx
                  ? 'bg-surface-tertiary border-l-2 border-primary'
                  : 'hover:bg-surface-tertiary'
              }`}
              onClick={() => onSelectFrame(idx)}
            >
              {/* 缩略图 */}
              <div className="w-16 h-9 bg-surface-container-lowest rounded-sm flex-shrink-0 flex items-center justify-center overflow-hidden">
                {frame.thumbnail ? (
                  <img
                    src={frame.thumbnail}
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
                  {frame.annotationCount} 个标注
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
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors"
            disabled={currentFrameIndex === 0}
            onClick={() => onSelectFrame(currentFrameIndex - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors"
            onClick={onPlayToggle}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors"
            disabled={currentFrameIndex >= frames.length - 1}
            onClick={() => onSelectFrame(currentFrameIndex + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default FrameList