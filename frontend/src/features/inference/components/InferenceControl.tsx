// 推理控制组件

import { useInferenceStore } from '../stores'

export function InferenceControl() {
  const config = useInferenceStore((s) => s.config)
  const isRunning = useInferenceStore((s) => s.isRunning)
  const stats = useInferenceStore((s) => s.stats)
  const setConfidenceThreshold = useInferenceStore((s) => s.setConfidenceThreshold)
  const setNmsThreshold = useInferenceStore((s) => s.setNmsThreshold)
  const startInference = useInferenceStore((s) => s.startInference)
  const stopInference = useInferenceStore((s) => s.stopInference)

  return (
    <div className="space-y-md">
      {/* 置信度阈值 */}
      <div className="space-y-sm">
        <div className="flex justify-between text-[11px] font-label-caps text-on-surface-muted">
          <span>置信度阈值</span>
          <span className="text-primary">{config.confidenceThreshold.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={config.confidenceThreshold}
          onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
          className="w-full accent-primary h-1 bg-surface-tertiary rounded-full appearance-none cursor-pointer"
        />
      </div>

      {/* NMS 重叠度 */}
      <div className="space-y-sm">
        <div className="flex justify-between text-[11px] font-label-caps text-on-surface-muted">
          <span>NMS 重叠度</span>
          <span className="text-primary">{config.nmsThreshold.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={config.nmsThreshold}
          onChange={(e) => setNmsThreshold(parseFloat(e.target.value))}
          className="w-full accent-primary h-1 bg-surface-tertiary rounded-full appearance-none cursor-pointer"
        />
      </div>

      {/* 统计信息 */}
      {stats.totalInferences > 0 && (
        <div className="pt-sm text-xs text-on-surface-muted">
          <p>推理次数: {stats.totalInferences}</p>
          <p>平均推理时间: {stats.avgInferenceTime.toFixed(1)}ms</p>
        </div>
      )}

      {/* 按钮组 */}
      <div className="pt-sm space-y-sm">
        <button
          onClick={isRunning ? stopInference : startInference}
          className="w-full h-10 bg-primary text-on-primary font-label-caps text-label-caps rounded flex items-center justify-center gap-sm hover:brightness-110 active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">{isRunning ? 'stop' : 'play_arrow'}</span>
          {isRunning ? '停止推理' : '执行推理'}
        </button>
        <button className="w-full h-10 border border-border text-on-surface font-label-caps text-label-caps rounded flex items-center justify-center gap-sm hover:bg-surface-tertiary transition-all">
          <span className="material-symbols-outlined text-[18px]">save</span>
          导出标签
        </button>
      </div>
    </div>
  )
}

export default InferenceControl