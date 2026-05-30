// 日志查看器面板组件

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { LogViewer, LogEntry } from '@/utils/logger'
import {
  Search,
  RefreshCw,
  Trash2,
  ChevronUp,
  ChevronDown,
  X,
  Terminal,
  GripVertical
} from 'lucide-react'

type SortOrder = 'asc' | 'desc'

interface LogViewerPanelProps {
  isOpen: boolean
  onClose: () => void
}

// 日志级别配置
const LEVEL_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  DEBUG: { color: 'text-[#9CA3AF]', bg: 'bg-[#374151]', label: '调试' },
  INFO: { color: 'text-[#34D399]', bg: 'bg-[#065F46]', label: '信息' },
  WARN: { color: 'text-[#FBBF24]', bg: 'bg-[#78350F]', label: '警告' },
  ERROR: { color: 'text-[#F87171]', bg: 'bg-[#7F1D1D]', label: '错误' },
}

// 分类配置
const CATEGORY_CONFIG: Record<string, { label: string; color: string }> = {
  capture: { label: '捕获', color: 'text-[#60A5FA]' },
  inference: { label: '推理', color: 'text-[#A78BFA]' },
  api: { label: 'API', color: 'text-[#34D399]' },
  train: { label: '训练', color: 'text-[#FB923C]' },
  ui: { label: '界面', color: 'text-[#F472B6]' },
}

export function LogViewerPanel({ isOpen, onClose }: LogViewerPanelProps) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<string[]>([])
  const [categoryFilter, setCategoryFilter] = useState<string[]>([])
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [autoScroll, setAutoScroll] = useState(true)

  // 拖拽状态
  const [position, setPosition] = useState({ x: 20, y: 20 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)

  // 订阅日志更新
  useEffect(() => {
    if (!isOpen) return
    setLogs(LogViewer.getLogs())

    const unsubscribe = LogViewer.subscribe((entry) => {
      setLogs((prev) => [...prev, entry])
    })

    return () => unsubscribe()
  }, [isOpen])

  // 过滤和排序日志
  const filteredLogs = useMemo(() => {
    let result = [...logs]

    if (search) {
      const searchLower = search.toLowerCase()
      result = result.filter(
        (log) =>
          log.msg.toLowerCase().includes(searchLower) ||
          (log.context && JSON.stringify(log.context).toLowerCase().includes(searchLower))
      )
    }

    if (levelFilter.length > 0) {
      result = result.filter((log) => levelFilter.includes(log.level))
    }

    if (categoryFilter.length > 0) {
      result = result.filter((log) => log.category && categoryFilter.includes(log.category))
    }

    result.sort((a, b) => {
      const diff = a.timestamp - b.timestamp
      return sortOrder === 'asc' ? diff : -diff
    })

    return result
  }, [logs, search, levelFilter, categoryFilter, sortOrder])

  // 拖拽处理
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input')) return
    setIsDragging(true)
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    })
  }, [position])

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      })
    }

    const handleMouseUp = () => setIsDragging(false)

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, dragOffset])

  // 切换级别过滤
  const toggleLevelFilter = (level: string) => {
    setLevelFilter((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    )
  }

  // 切换分类过滤
  const toggleCategoryFilter = (category: string) => {
    setCategoryFilter((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    )
  }

  // 清空日志
  const handleClear = () => {
    LogViewer.clear()
    setLogs([])
  }

  // 刷新日志
  const handleRefresh = () => {
    setLogs(LogViewer.getLogs())
  }

  // 动画类
  const animationClass = isOpen
    ? 'opacity-100 scale-100 translate-y-0'
    : 'opacity-0 scale-95 translate-y-2 pointer-events-none'

  if (!isOpen && !animationClass.includes('opacity-100')) {
    return null
  }

  return (
    <div
      ref={panelRef}
      className={`fixed z-[100] transition-all duration-200 ease-out ${animationClass}`}
      style={{
        left: position.x,
        top: position.y,
        width: '720px',
        maxWidth: 'calc(100vw - 40px)'
      }}
    >
      <div className="bg-[#20201e] rounded-lg border-2 border-[#4a4845] shadow-2xl flex flex-col max-h-[70vh]">
        {/* Header - 可拖动 */}
        <div
          onMouseDown={handleMouseDown}
          className={`flex items-center justify-between px-2 h-6 border-b-2 border-[#4a4845] bg-[#30302e] rounded-t-lg cursor-move select-none ${isDragging ? 'cursor-grabbing' : ''}`}
        >
          <div className="flex items-center gap-1">
            <GripVertical size={10} className="text-[#6B7280]" />
            <Terminal size={12} className="text-[#d97757]" />
            <h2 className="text-xs font-medium text-[#E8E6E3]">日志</h2>
            <span className="text-[9px] text-[#A39E9A] bg-[#3D3B39] px-1 py-0.5 rounded">
              {filteredLogs.length}/{logs.length}
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              onClick={handleRefresh}
              className="p-0.5 text-[#A39E9A] hover:text-[#E8E6E3] transition-colors"
              title="刷新"
            >
              <RefreshCw size={10} />
            </button>
            <button
              onClick={handleClear}
              className="p-0.5 text-[#A39E9A] hover:text-[#F87171] transition-colors"
              title="清空"
            >
              <Trash2 size={10} />
            </button>
            <button
              onClick={onClose}
              className="p-0.5 text-[#A39E9A] hover:text-[#E53935] transition-colors"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* 工具栏 - 精简 */}
        <div className="flex items-center gap-2 px-2 py-1.5 border-b-2 border-[#4a4845] bg-[#252523]">
          {/* 搜索 */}
          <div className="relative flex-1 max-w-[200px]">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索..."
              className="w-full pl-7 pr-2 py-1 bg-[#1c1c1a] border border-[#3D3B39] rounded text-xs text-[#E8E6E3] placeholder-[#6B7280] focus:outline-none focus:border-[#d97757]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#A39E9A]"
              >
                <X size={10} />
              </button>
            )}
          </div>

          {/* 级别过滤 */}
          <div className="flex items-center gap-0.5">
            {Object.keys(LEVEL_CONFIG).map((level) => (
              <button
                key={level}
                onClick={() => toggleLevelFilter(level)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  levelFilter.includes(level)
                    ? `${LEVEL_CONFIG[level].bg} ${LEVEL_CONFIG[level].color}`
                    : 'text-[#6B7280] hover:text-[#A39E9A] bg-[#1c1c1a]'
                }`}
              >
                {LEVEL_CONFIG[level].label}
              </button>
            ))}
          </div>

          {/* 分类过滤 */}
          <div className="flex items-center gap-0.5">
            {Object.keys(CATEGORY_CONFIG).map((category) => (
              <button
                key={category}
                onClick={() => toggleCategoryFilter(category)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                  categoryFilter.includes(category)
                    ? 'bg-[#3D3B39] text-[#E8E6E3]'
                    : 'text-[#6B7280] hover:text-[#A39E9A]'
                }`}
              >
                {CATEGORY_CONFIG[category].label}
              </button>
            ))}
          </div>

          {/* 排序 */}
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-[#6B7280] hover:text-[#A39E9A] bg-[#1c1c1a] rounded transition-colors ml-auto"
          >
            {sortOrder === 'asc' ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
          </button>
        </div>

        {/* 日志列表 */}
        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 font-mono text-[10px] bg-[#1a1a18] max-h-[400px]">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-[#6B7280]">
              <Terminal size={20} className="mb-1 opacity-50" />
              <p>暂无日志</p>
            </div>
          ) : (
            filteredLogs.map((log, idx) => {
              const levelStyle = LEVEL_CONFIG[log.level] || LEVEL_CONFIG['INFO']
              const categoryStyle = log.category ? CATEGORY_CONFIG[log.category] : null

              return (
                <div
                  key={`${log.timestamp}-${idx}`}
                  className="px-2 py-1 rounded bg-[#252523] hover:bg-[#2d2d2b] transition-colors group"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#6B7280] shrink-0">{log.time.split(' ')[1]}</span>
                    <span className={`px-1 py-0.5 rounded text-[9px] font-medium ${levelStyle.bg} ${levelStyle.color} shrink-0`}>
                      {log.level}
                    </span>
                    {categoryStyle && (
                      <span className={`px-1 py-0.5 rounded text-[9px] bg-[#3D3B39] ${categoryStyle.color} shrink-0`}>
                        {categoryStyle.label}
                      </span>
                    )}
                    <span className="text-[#D1D5DB] truncate">{log.msg}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-3 py-1 border-t-2 border-[#4a4845] bg-[#252523] text-[9px] text-[#6B7280]">
          <span>日志上限: 500 条</span>
          <label className="flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="w-2.5 h-2.5 rounded"
            />
            自动滚动
          </label>
        </div>
      </div>
    </div>
  )
}

export default LogViewerPanel