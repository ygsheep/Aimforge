// 画布工具栏组件

import { useCanvasStore } from '../stores'

type Tool = 'select' | 'rect' | 'circle' | 'polygon'

interface ToolConfig {
  id: Tool
  icon: string
  label: string
  shortcut: string
}

const TOOLS: ToolConfig[] = [
  { id: 'select', icon: 'play_arrow', label: '执行推理', shortcut: '' },
  { id: 'rect', icon: 'check_box_outline_blank', label: '矩形', shortcut: 'R' },
  { id: 'circle', icon: 'radio_button_unchecked', label: '圆形', shortcut: 'C' },
  { id: 'polygon', icon: 'pentagon', label: '多边形', shortcut: 'P' },
]

export function CanvasToolbar() {
  const selectedTool = useCanvasStore((s) => s.selectedTool)
  const setSelectedTool = useCanvasStore((s) => s.setSelectedTool)

  return (
    <div className="flex flex-col gap-xs p-1 bg-surface-container-high border border-border rounded shadow-xl">
      {TOOLS.map((tool) => (
        <button
          key={tool.id}
          className={clsx(
            'w-8 h-8 flex items-center justify-center rounded transition-all duration-150',
            selectedTool === tool.id
              ? 'bg-primary text-on-primary'
              : 'text-on-surface-muted hover:bg-surface-tertiary'
          )}
          onClick={() => setSelectedTool(tool.id)}
          title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
        >
          <span className="material-symbols-outlined text-[18px]">{tool.icon}</span>
        </button>
      ))}
    </div>
  )
}

// 简单的 clsx 替代函数
function clsx(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export default CanvasToolbar