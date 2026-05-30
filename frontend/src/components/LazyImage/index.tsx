// 懒加载图片组件 - 带 blur-up 渐进加载效果
// 支持两种渲染模式：img 标签（URL/Blob）和 Canvas（高性能二进制渲染）

import { useState, useEffect, useRef, ImgHTMLAttributes } from 'react'

interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onLoad' | 'onError'> {
  /** 图片地址 */
  src?: string
  /** 二进制 JPEG 数据（优先级高于 src，使用 Canvas 渲染） */
  binaryData?: Uint8Array
  /** 占位图/缩略图 (blur-up 效果) */
  placeholder?: string
  /** 加载失败显示的图片 */
  fallbackSrc?: string
  /** 加载完成回调 */
  onLoad?: () => void
  /** 加载错误回调 */
  onError?: (error: Error) => void
  /** 是否启用 blur-up 效果 */
  blurUp?: boolean
  /** 过渡动画时长 (ms) */
  transitionDuration?: number
}

export function LazyImage({
  src,
  binaryData,
  placeholder,
  fallbackSrc = '',
  onLoad,
  onError,
  blurUp = true,
  transitionDuration = 300,
  className = '',
  alt = '',
  ...props
}: LazyImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hasLoadedRef = useRef(false)
  const imageBitmapRef = useRef<ImageBitmap | null>(null)

  // 渲染模式：binaryData 优先，使用 Canvas 渲染
  const useCanvas = !!binaryData

  // 监听数据变化，重置状态
  useEffect(() => {
    setLoaded(false)
    setError(false)
    hasLoadedRef.current = false
  }, [src, binaryData?.length])

  // Canvas 模式：渲染二进制数据
  useEffect(() => {
    if (!useCanvas || !binaryData || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const render = async () => {
      try {
        // 关闭旧的 ImageBitmap 释放内存
        if (imageBitmapRef.current) {
          imageBitmapRef.current.close()
          imageBitmapRef.current = null
        }

        // 从二进制数据创建 ImageBitmap
        const blob = new Blob([binaryData], { type: 'image/jpeg' })
        const imageBitmap = await createImageBitmap(blob)
        imageBitmapRef.current = imageBitmap

        // 设置 canvas 尺寸并绘制
        canvas.width = imageBitmap.width
        canvas.height = imageBitmap.height
        ctx.drawImage(imageBitmap, 0, 0)

        // 标记加载完成
        if (!hasLoadedRef.current) {
          hasLoadedRef.current = true
          setLoaded(true)
          onLoad?.()
        }
      } catch (e) {
        console.error('Canvas render error:', e)
        setError(true)
        onError?.(new Error('Failed to render binary image'))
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
  }, [useCanvas, binaryData, onLoad, onError])

  const handleLoad = () => {
    if (hasLoadedRef.current) return
    hasLoadedRef.current = true
    setLoaded(true)
    onLoad?.()
  }

  const handleError = () => {
    setError(true)
    if (fallbackSrc && imgRef.current) {
      imgRef.current.src = fallbackSrc
    }
    onError?.(new Error('Image failed to load'))
  }

  // Canvas 渲染模式
  if (useCanvas) {
    return (
      <div className={`relative overflow-hidden ${className}`} style={{ transitionDuration: `${transitionDuration}ms` }}>
        {/* Canvas 渲染 */}
        <canvas
          ref={canvasRef}
          className={`w-full h-full object-contain transition-all`}
          style={{
            opacity: loaded ? 1 : 0,
            transitionDuration: `${transitionDuration}ms`,
          }}
        />

        {/* 加载中骨架屏 */}
        {!loaded && !error && (
          <div className="absolute inset-0 bg-[#363432] animate-pulse flex items-center justify-center">
            <span className="material-symbols-outlined text-[#55433d]">image</span>
          </div>
        )}

        {/* 加载失败显示 */}
        {error && (
          <div className="absolute inset-0 bg-[#20201e] flex items-center justify-center">
            <div className="text-center">
              <span className="material-symbols-outlined text-[#55433d] text-2xl">broken_image</span>
              <p className="text-[10px] text-[#55433d] mt-1">渲染失败</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  // 原有的 img 标签模式
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ transitionDuration: `${transitionDuration}ms` }}>
      {/* 占位图/缩略图 */}
      {blurUp && placeholder && !loaded && (
        <img
          src={placeholder}
          alt=""
          className="absolute inset-0 w-full h-full object-cover transition-opacity"
          style={{ opacity: loaded ? 0 : 1, filter: 'blur(10px)', transform: 'scale(1.1)' }}
          aria-hidden="true"
        />
      )}

      {/* 实际图片 */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={`w-full h-full object-cover transition-all`}
        style={{
          opacity: loaded ? 1 : 0,
          transitionDuration: `${transitionDuration}ms`,
        }}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
        {...props}
      />

      {/* 加载中骨架屏 */}
      {!loaded && !error && (
        <div className="absolute inset-0 bg-[#363432] animate-pulse flex items-center justify-center">
          <span className="material-symbols-outlined text-[#55433d]">image</span>
        </div>
      )}

      {/* 加载失败显示 */}
      {error && !fallbackSrc && (
        <div className="absolute inset-0 bg-[#20201e] flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-[#55433d] text-2xl">broken_image</span>
            <p className="text-[10px] text-[#55433d] mt-1">加载失败</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default LazyImage