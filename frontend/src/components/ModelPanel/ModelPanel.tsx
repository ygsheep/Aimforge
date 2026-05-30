import { Cpu, Play, CheckCircle, XCircle, Loader2 } from 'lucide-react'

export interface ModelInfo {
  id: string
  name: string
  type: string
  path: string
  size: number
  status: 'loaded' | 'unloaded' | 'loading'
  accuracy?: number
}

interface ModelPanelProps {
  models?: ModelInfo[]
  currentModelId?: string
  onLoadModel?: (modelId: string) => void
  onUnloadModel?: (modelId: string) => void
  onRunInference?: () => void
}

export function ModelPanel({
  models = [],
  currentModelId,
  onLoadModel = () => {},
  onUnloadModel = () => {},
  onRunInference = () => {},
}: ModelPanelProps) {
  return (
    <div className="flex flex-col h-full">
      {/* 标题 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
          <Cpu size={18} />
          模型管理
        </h3>
      </div>

      {/* 模型列表 */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {models.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-on-surface-muted py-8">
            <Cpu size={32} className="mb-2 opacity-50" />
            <p className="text-body-sm">暂无模型</p>
            <p className="text-body-xs">请先添加模型文件</p>
          </div>
        ) : (
          models.map((model) => (
            <div
              key={model.id}
              className={`p-3 rounded-sm border transition-colors ${
                currentModelId === model.id
                  ? 'bg-surface-tertiary border-primary'
                  : 'bg-surface-container border-border hover:border-outline'
              }`}
            >
              {/* 模型名称和状态 */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-body-sm text-on-surface font-medium truncate">
                  {model.name}
                </span>
                <ModelStatus status={model.status} />
              </div>

              {/* 模型信息 */}
              <div className="flex items-center gap-2 text-body-xs text-on-surface-muted mb-3">
                <span className="px-1.5 py-0.5 bg-surface-tertiary rounded-sm">{model.type}</span>
                <span>{formatSize(model.size)}</span>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                {model.status === 'loaded' ? (
                  <button
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-body-xs bg-error/20 text-error hover:bg-error/30 rounded-sm transition-colors"
                    onClick={() => onUnloadModel(model.id)}
                  >
                    <XCircle size={14} />
                    <span>卸载</span>
                  </button>
                ) : model.status === 'loading' ? (
                  <button
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-body-xs bg-surface-tertiary text-on-surface-muted rounded-sm cursor-wait"
                    disabled
                  >
                    <Loader2 size={14} className="animate-spin" />
                    <span>加载中</span>
                  </button>
                ) : (
                  <button
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-body-xs bg-primary-container text-on-primary-container hover:bg-primary/20 rounded-sm transition-colors"
                    onClick={() => onLoadModel(model.id)}
                  >
                    <CheckCircle size={14} />
                    <span>加载</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 推理按钮 */}
      <div className="p-3 border-t border-border">
        <button
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-body-sm bg-primary text-on-primary hover:bg-primary/90 rounded-sm transition-colors"
          onClick={onRunInference}
          disabled={!currentModelId}
        >
          <Play size={16} />
          <span>运行推理</span>
        </button>
      </div>
    </div>
  )
}

function ModelStatus({ status }: { status: ModelInfo['status'] }) {
  if (status === 'loaded') {
    return (
      <span className="flex items-center gap-1 text-body-xs text-success">
        <CheckCircle size={12} />
        已加载
      </span>
    )
  }
  if (status === 'loading') {
    return (
      <span className="flex items-center gap-1 text-body-xs text-warning">
        <Loader2 size={12} className="animate-spin" />
        加载中
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-body-xs text-on-surface-muted">
      <XCircle size={12} />
      未加载
    </span>
  )
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

export default ModelPanel