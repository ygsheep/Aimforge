import { Crosshair, Minus, Square, X } from 'lucide-react'

export function TitleBar() {
  const isMac = false // 可以根据平台检测调整

  return (
    <header
      className={`h-9 bg-surface-container flex items-center justify-between px-4 border-b border-border ${
        isMac ? 'pl-20' : ''
      }`}
      data-tauri-drag-region
    >
      {/* 应用标题 */}
      <div className="flex items-center gap-2" data-tauri-drag-region>
        <Crosshair size={18} className="text-primary" />
        <span className="font-headline text-headline-md text-on-surface">AimForge</span>
      </div>

      {/* 窗口控制按钮 (仅非 Mac) */}
      {!isMac && (
        <div className="flex items-center gap-1">
          <button
            className="w-8 h-8 flex items-center justify-center text-on-surface-muted hover:bg-surface-tertiary rounded-sm transition-colors"
            title="最小化"
          >
            <Minus size={16} />
          </button>
          <button
            className="w-8 h-8 flex items-center justify-center text-on-surface-muted hover:bg-surface-tertiary rounded-sm transition-colors"
            title="最大化"
          >
            <Square size={14} />
          </button>
          <button
            className="w-8 h-8 flex items-center justify-center text-on-surface-muted hover:bg-error hover:text-white rounded-sm transition-colors"
            title="关闭"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </header>
  )
}

export default TitleBar