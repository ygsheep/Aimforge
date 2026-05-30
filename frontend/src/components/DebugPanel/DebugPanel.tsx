import { Activity, Cpu, Clock, Zap, AlertCircle, Terminal } from 'lucide-react'

interface DebugPanelProps {
  fps?: number
  inferenceTime?: number
  memoryUsage?: number
  gpuUsage?: number
  logs?: { timestamp: number; level: 'info' | 'warn' | 'error'; message: string }[]
}

export function DebugPanel({
  fps = 0,
  inferenceTime = 0,
  memoryUsage = 0,
  gpuUsage = 0,
  logs = [],
}: DebugPanelProps) {
  const stats = [
    { label: '帧率', value: `${fps}`, unit: 'FPS', icon: Activity, color: 'text-primary' },
    { label: '推理耗时', value: `${inferenceTime}`, unit: 'ms', icon: Clock, color: 'text-secondary' },
    { label: '内存', value: `${memoryUsage.toFixed(1)}`, unit: 'MB', icon: Cpu, color: 'text-tertiary' },
    { label: 'GPU', value: `${gpuUsage.toFixed(1)}`, unit: '%', icon: Zap, color: 'text-warning' },
  ]

  return (
    <div className="flex flex-col h-full">
      {/* 标题 */}
      <div className="p-3 border-b border-border">
        <h3 className="font-headline text-headline-md text-on-surface flex items-center gap-2">
          <Terminal size={18} />
          调试面板
        </h3>
      </div>

      {/* 性能指标 */}
      <div className="p-3 border-b border-border">
        <h4 className="text-body-xs text-on-surface-muted uppercase tracking-wider mb-3">性能</h4>
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="p-2 bg-surface-container rounded-sm"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <stat.icon size={12} className={stat.color} />
                <span className="text-body-xs text-on-surface-muted">{stat.label}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-headline-md font-mono ${stat.color}`}>
                  {stat.value}
                </span>
                <span className="text-body-xs text-on-surface-muted">{stat.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 日志输出 */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="p-3 border-b border-border">
          <h4 className="text-body-xs text-on-surface-muted uppercase tracking-wider">日志</h4>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 font-mono text-body-xs">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-on-surface-muted py-4">
              <AlertCircle size={16} className="mb-1 opacity-50" />
              <span>暂无日志</span>
            </div>
          ) : (
            logs.map((log, idx) => (
              <div
                key={idx}
                className={`p-1.5 rounded-sm ${
                  log.level === 'error'
                    ? 'bg-error/10 text-error'
                    : log.level === 'warn'
                    ? 'bg-warning/10 text-warning'
                    : 'text-on-surface-muted'
                }`}
              >
                <span className="text-on-surface-muted">
                  [{new Date(log.timestamp).toLocaleTimeString()}]
                </span>{' '}
                {log.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default DebugPanel