// 骨架屏组件 - 加载时显示占位

import { HTMLAttributes, forwardRef } from 'react'

// 变体类型
type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded'

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** 骨架屏变体 */
  variant?: SkeletonVariant
  /** 宽度 */
  width?: string | number
  /** 高度 */
  height?: string | number
  /** 是否显示动画 */
  animated?: boolean
  /** 圆角大小 (variant=rounded 时有效) */
  borderRadius?: string | number
}

// 基础骨架屏
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      animated = true,
      borderRadius,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const variantClasses: Record<SkeletonVariant, string> = {
      text: 'rounded',
      circular: 'rounded-full',
      rectangular: '',
      rounded: 'rounded-lg',
    }

    const defaultHeights: Record<SkeletonVariant, string> = {
      text: '1em',
      circular: '40px',
      rectangular: '100px',
      rounded: '100px',
    }

    return (
      <div
        ref={ref}
        className={`bg-[#363432] ${animated ? 'animate-pulse' : ''} ${
          variantClasses[variant]
        } ${className}`}
        style={{
          width: width ?? (variant === 'text' ? '100%' : undefined),
          height: height ?? defaultHeights[variant],
          borderRadius:
            borderRadius ??
            (variant === 'rounded' ? '8px' : variant === 'circular' ? '50%' : undefined),
          ...style,
        }}
        {...props}
      />
    )
  }
)

Skeleton.displayName = 'Skeleton'

// 文本骨架屏 - 多行文本占位
interface SkeletonTextProps {
  lines?: number
  spacing?: string
  className?: string
}

export function SkeletonText({ lines = 3, spacing = '0.5rem', className = '' }: SkeletonTextProps) {
  return (
    <div className={`w-full ${className}`} style={{ display: 'flex', flexDirection: 'column', gap: spacing }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 ? '60%' : '100%'}
          height="1em"
        />
      ))}
    </div>
  )
}

// 卡片骨架屏
interface SkeletonCardProps {
  title?: boolean
  description?: boolean
  avatar?: boolean
  action?: boolean
  className?: string
}

export function SkeletonCard({
  title = true,
  description = true,
  avatar = false,
  action = false,
  className = '',
}: SkeletonCardProps) {
  return (
    <div className={`p-4 bg-[#20201e] border border-[#3D3B39] rounded-lg ${className}`}>
      <div className="flex items-start gap-3">
        {avatar && <Skeleton variant="circular" width={40} height={40} />}
        <div className="flex-1">
          {title && <Skeleton variant="text" width="60%" height="1.2em" className="mb-2" />}
          {description && <SkeletonText lines={2} />}
        </div>
      </div>
      {action && <Skeleton variant="rounded" height={32} className="mt-3" />}
    </div>
  )
}

// 图片骨架屏
interface SkeletonImageProps {
  aspectRatio?: string
  className?: string
}

export function SkeletonImage({ aspectRatio = '16/9', className = '' }: SkeletonImageProps) {
  return (
    <div className={className} style={{ aspectRatio }}>
      <Skeleton variant="rectangular" width="100%" height="100%" />
    </div>
  )
}

// 列表骨架屏
interface SkeletonListProps {
  count?: number
  avatar?: boolean
  className?: string
}

export function SkeletonList({ count = 5, avatar = false, className = '' }: SkeletonListProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-2">
          {avatar && <Skeleton variant="circular" width={32} height={32} />}
          <div className="flex-1">
            <Skeleton variant="text" width="40%" height="1em" className="mb-1" />
            <Skeleton variant="text" width="70%" height="0.8em" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default Skeleton