// 右侧面板组件

import { LabelPanel } from '../../features/label/components/LabelPanel'
import { InferenceControl } from '../../features/inference/components/InferenceControl'

export function RightPanel() {
  return (
    <aside className="w-[280px] flex-shrink-0 bg-surface-container border-l border-border flex flex-col h-full overflow-hidden">
      {/* 标签管理 - 上半部 */}
      <div className="flex flex-col h-1/2 border-b border-border">
        <header className="h-10 px-md flex items-center justify-between bg-surface-secondary border-b border-border">
          <span className="font-label-caps text-label-caps text-on-surface">标签管理</span>
        </header>
        <div className="flex-1 overflow-y-auto">
          <LabelPanel />
        </div>
      </div>

      {/* 推理控制 - 下半部 */}
      <div className="flex flex-col h-1/2">
        <header className="h-10 px-md flex items-center bg-surface-secondary border-b border-border">
          <span className="font-label-caps text-label-caps text-on-surface">推理控制</span>
        </header>
        <div className="flex-1 overflow-y-auto p-md">
          <InferenceControl />
        </div>
      </div>
    </aside>
  )
}

export default RightPanel