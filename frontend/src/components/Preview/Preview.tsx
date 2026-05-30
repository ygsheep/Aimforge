import { useRef, useEffect, useState } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react'
import { logger } from '../../utils/logger'

interface PreviewProps {
  streamUrl?: string
  isPlaying?: boolean
  volume?: number
  isMuted?: boolean
  onPlayToggle?: () => void
  onVolumeChange?: (volume: number) => void
  onMuteToggle?: () => void
  onFullscreen?: () => void
}

export function Preview({
  streamUrl,
  isPlaying = false,
  volume = 1,
  isMuted = false,
  onPlayToggle = () => {},
  onVolumeChange: _onVolumeChange = () => {},
  onMuteToggle = () => {},
  onFullscreen = () => {},
}: PreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (videoRef.current && streamUrl) {
      videoRef.current.src = streamUrl
      videoRef.current.load()
    }
  }, [streamUrl])

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch((err) => logger.error('视频播放失败', { error: err.message }))
      } else {
        videoRef.current.pause()
      }
    }
  }, [isPlaying])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume
    }
  }, [volume])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted
    }
  }, [isMuted])

  if (!streamUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-surface-dim">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
            <Play size={32} className="text-on-surface-muted" />
          </div>
          <h3 className="font-headline text-headline-md text-on-surface mb-2">实时预览</h3>
          <p className="text-body-sm text-on-surface-muted">
            开始屏幕捕获以查看实时预览
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full bg-black">
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        playsInline
        muted={isMuted}
        onLoadedData={() => setIsReady(true)}
        onWaiting={() => setIsReady(false)}
      />

      {/* 控制栏 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
        <div className="flex items-center gap-2">
          {/* 播放/暂停 */}
          <button
            className="p-2 text-white hover:bg-white/20 rounded-sm transition-colors"
            onClick={onPlayToggle}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>

          {/* 进度条 (简化版) */}
          <div className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div className="h-full bg-primary" style={{ width: '0%' }} />
          </div>

          {/* 音量控制 */}
          <button
            className="p-2 text-white hover:bg-white/20 rounded-sm transition-colors"
            onClick={onMuteToggle}
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          {/* 全屏 */}
          <button
            className="p-2 text-white hover:bg-white/20 rounded-sm transition-colors"
            onClick={onFullscreen}
          >
            <Maximize size={18} />
          </button>
        </div>
      </div>

      {/* 加载状态 */}
      {!isReady && streamUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}

export default Preview