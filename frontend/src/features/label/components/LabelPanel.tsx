// Label 面板组件

import { useLabelStore } from '../stores'
import { MousePointer2, Square, Circle, Trash2, Undo, Redo } from 'lucide-react'

export function LabelPanel() {
  const labels = useLabelStore((s) => s.labels)
  const selectedLabelId = useLabelStore((s) => s.selectedLabelId)
  const selectLabel = useLabelStore((s) => s.selectLabel)
  const addLabel = useLabelStore((s) => s.addLabel)

  const handleAddLabel = () => {
    const colors = ['#E53935', '#4A90D9', '#4CAF50', '#FFC107', '#9C27B0', '#FF5722']
    const names = ['新标签', 'New Label']
    const randomColor = colors[Math.floor(Math.random() * colors.length)]
    addLabel({
      name: names[Math.floor(Math.random() * names.length)],
      color: randomColor,
    })
  }

  return (
    <div className="flex flex-col h-full">
      {/* 工具栏 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface mb-3">工具</h3>
        <div className="flex gap-1">
          <button
            className={`p-2 rounded-sm transition-colors text-on-surface-muted hover:bg-surface-tertiary`}
            title="选择 (V)"
          >
            <MousePointer2 size={18} />
          </button>
          <button
            className={`p-2 rounded-sm transition-colors text-on-surface-muted hover:bg-surface-tertiary`}
            title="矩形 (R)"
          >
            <Square size={18} />
          </button>
          <button
            className={`p-2 rounded-sm transition-colors text-on-surface-muted hover:bg-surface-tertiary`}
            title="圆形 (C)"
          >
            <Circle size={18} />
          </button>
        </div>
      </div>

      {/* 标签列表 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface mb-3">标签</h3>
        <div className="space-y-1">
          {labels.map((label) => (
            <button
              key={label.id}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-sm transition-colors ${
                selectedLabelId === label.id
                  ? 'bg-surface-tertiary border-l-2 border-primary'
                  : 'hover:bg-surface-tertiary'
              }`}
              onClick={() => selectLabel(label.id)}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: label.color }}
              />
              <span className="text-body-sm text-on-surface flex-1 text-left">{label.name}</span>
              {label.shortcut && (
                <span className="text-body-xs text-on-surface-muted font-mono">{label.shortcut}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="p-3 border-b border-border">
        <div className="flex gap-1">
          <button
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-body-sm text-on-surface-muted hover:bg-surface-tertiary rounded-sm transition-colors"
            title="撤销 (Ctrl+Z)"
          >
            <Undo size={16} />
            <span>撤销</span>
          </button>
          <button
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-body-sm text-on-surface-muted hover:bg-surface-tertiary rounded-sm transition-colors"
            title="重做 (Ctrl+Y)"
          >
            <Redo size={16} />
            <span>重做</span>
          </button>
        </div>
      </div>

      {/* 添加/删除按钮 */}
      <div className="p-3 mt-auto space-y-2">
        <button
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-body-sm text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors"
          onClick={handleAddLabel}
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>添加标签</span>
        </button>
        <button className="w-full flex items-center justify-center gap-2 px-3 py-2 text-body-sm text-error hover:bg-error-container rounded-sm transition-colors">
          <Trash2 size={16} />
          <span>删除选中</span>
        </button>
      </div>
    </div>
  )
}

export default LabelPanel