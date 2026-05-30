import { MousePointer2, Circle, Square, Trash2, Undo, Redo } from 'lucide-react'

// 标注类目定义
export const LABEL_CATEGORIES = [
  { id: 'person', name: '人物', color: '#4A90D9', shortcut: '1' },
  { id: 'enemy', name: '敌人', color: '#E53935', shortcut: '2' },
  { id: 'item', name: '物品', color: '#FFC107', shortcut: '3' },
  { id: 'radar', name: '雷达', color: '#4CAF50', shortcut: '4' },
] as const

export type LabelCategory = typeof LABEL_CATEGORIES[number]['id']

interface LabelPanelProps {
  selectedCategory?: LabelCategory
  onSelectCategory?: (category: LabelCategory) => void
  tool?: 'select' | 'rect' | 'circle'
  onToolChange?: (tool: 'select' | 'rect' | 'circle') => void
}

export function LabelPanel({
  selectedCategory = 'person',
  onSelectCategory = () => {},
  tool = 'rect',
  onToolChange = () => {},
}: LabelPanelProps) {
  return (
    <div className="flex flex-col h-full">
      {/* 工具栏 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface mb-3">工具</h3>
        <div className="flex gap-1">
          <button
            className={`p-2 rounded-sm transition-colors ${
              tool === 'select'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:bg-surface-tertiary'
            }`}
            onClick={() => onToolChange('select')}
            title="选择 (V)"
          >
            <MousePointer2 size={18} />
          </button>
          <button
            className={`p-2 rounded-sm transition-colors ${
              tool === 'rect'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:bg-surface-tertiary'
            }`}
            onClick={() => onToolChange('rect')}
            title="矩形 (R)"
          >
            <Square size={18} />
          </button>
          <button
            className={`p-2 rounded-sm transition-colors ${
              tool === 'circle'
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-muted hover:bg-surface-tertiary'
            }`}
            onClick={() => onToolChange('circle')}
            title="圆形 (C)"
          >
            <Circle size={18} />
          </button>
        </div>
      </div>

      {/* 标注类目 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface mb-3">类目</h3>
        <div className="space-y-2">
          {LABEL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-sm transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-surface-tertiary border-l-2 border-primary'
                  : 'hover:bg-surface-tertiary'
              }`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <span className="text-body-sm text-on-surface flex-1 text-left">{cat.name}</span>
              <span className="text-body-xs text-on-surface-muted font-mono">{cat.shortcut}</span>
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

      {/* 删除按钮 */}
      <div className="p-3 mt-auto">
        <button className="w-full flex items-center justify-center gap-2 px-3 py-2 text-body-sm text-error hover:bg-error-container rounded-sm transition-colors">
          <Trash2 size={16} />
          <span>删除选中</span>
        </button>
      </div>
    </div>
  )
}

export default LabelPanel