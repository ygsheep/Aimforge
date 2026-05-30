// 数据集选择面板组件

import { useState, useEffect, useRef, useCallback } from 'react'
import { LazyImage } from '../LazyImage'
import { X, GripVertical, FolderOpen } from 'lucide-react'

interface Frame {
  id: string
  thumbnail: string
  timestamp: string
  labeled: boolean
}

interface DatasetSelectorPanelProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (datasetId: string) => void
}

// 模拟数据 - 实际使用时从 API 获取
const mockFrames: Frame[] = [
  { id: 'FRM_0821', thumbnail: 'https://picsum.photos/seed/frame1/320/180', timestamp: '10:42:15', labeled: true },
  { id: 'FRM_0822', thumbnail: 'https://picsum.photos/seed/frame2/320/180', timestamp: '10:42:21', labeled: false },
  { id: 'FRM_0823', thumbnail: 'https://picsum.photos/seed/frame3/320/180', timestamp: '10:42:30', labeled: true },
  { id: 'FRM_0824', thumbnail: 'https://picsum.photos/seed/frame4/320/180', timestamp: '10:42:45', labeled: true },
  { id: 'FRM_0825', thumbnail: 'https://picsum.photos/seed/frame5/320/180', timestamp: '10:43:02', labeled: false },
  { id: 'FRM_0826', thumbnail: 'https://picsum.photos/seed/frame6/320/180', timestamp: '10:43:15', labeled: false },
  { id: 'FRM_0827', thumbnail: 'https://picsum.photos/seed/frame7/320/180', timestamp: '10:43:22', labeled: true },
  { id: 'FRM_0828', thumbnail: 'https://picsum.photos/seed/frame8/320/180', timestamp: '10:43:35', labeled: true },
]

type FilterType = 'all' | 'unlabeled' | 'labeled'

export function DatasetSelectorModal({ isOpen, onClose, onSelect }: DatasetSelectorPanelProps) {
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // 拖拽状态
  const [position, setPosition] = useState({ x: 100, y: 80 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const panelRef = useRef<HTMLDivElement>(null)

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

  // 动画类
  const animationClass = isOpen
    ? 'opacity-100 scale-100 translate-y-0'
    : 'opacity-0 scale-95 translate-y-2 pointer-events-none'

  if (!isOpen && !animationClass.includes('opacity-100')) {
    return null
  }

  const filteredFrames = mockFrames.filter(frame => {
    if (filter === 'labeled' && !frame.labeled) return false
    if (filter === 'unlabeled' && frame.labeled) return false
    if (search && !frame.id.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleSelect = (id: string) => {
    setSelectedId(id)
    onSelect(id)
    onClose()
  }

  return (
    <div
      ref={panelRef}
      className={`fixed z-[100] transition-all duration-200 ease-out ${animationClass}`}
      style={{
        left: position.x,
        top: position.y,
        width: '800px',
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
            <FolderOpen size={12} className="text-[#d97757]" />
            <h2 className="text-xs font-medium text-[#E8E6E3]">选择数据集</h2>
            <span className="text-[9px] text-[#A39E9A] bg-[#3D3B39] px-1 py-0.5 rounded">
              {filteredFrames.length} 项
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-0.5 text-[#A39E9A] hover:text-[#E53935] transition-colors"
          >
            <X size={12} />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 px-2 py-1.5 border-b-2 border-[#4a4845] bg-[#252523]">
          <div className="flex gap-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-[#d97757] text-white'
                  : 'text-[#A39E9A] hover:text-[#E8E6E3] bg-[#1c1c1a]'
              }`}
            >
              全部
            </button>
            <button
              onClick={() => setFilter('unlabeled')}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                filter === 'unlabeled'
                  ? 'bg-[#d97757] text-white'
                  : 'text-[#A39E9A] hover:text-[#E8E6E3] bg-[#1c1c1a]'
              }`}
            >
              未标注
            </button>
            <button
              onClick={() => setFilter('labeled')}
              className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                filter === 'labeled'
                  ? 'bg-[#d97757] text-white'
                  : 'text-[#A39E9A] hover:text-[#E8E6E3] bg-[#1c1c1a]'
              }`}
            >
              已标注
            </button>
          </div>
          <div className="relative flex items-center flex-1 max-w-[180px]">
            <span className="material-symbols-outlined absolute left-2 text-[14px] text-[#6B7280]">search</span>
            <input
              className="w-full bg-[#1c1c1a] border border-[#3D3B39] text-[#E8E6E3] text-xs pl-7 pr-2 py-1 rounded focus:outline-none focus:border-[#d97757]"
              placeholder="搜索..."
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2 text-[#6B7280] hover:text-[#A39E9A]"
              >
                <X size={10} />
              </button>
            )}
          </div>
        </div>

        {/* Thumbnails Grid */}
        <div className="flex-1 overflow-y-auto p-3 grid grid-cols-4 gap-2 bg-[#1a1a18] max-h-[400px]">
          {filteredFrames.map((frame) => (
            <div
              key={frame.id}
              onClick={() => handleSelect(frame.id)}
              className={`flex flex-col bg-[#252523] border-2 rounded overflow-hidden cursor-pointer transition-all group hover:border-[#d97757] ${
                selectedId === frame.id
                  ? 'border-[#d97757]'
                  : 'border-[#3D3B39]'
              }`}
            >
              <div className="aspect-video relative">
                <LazyImage
                  src={frame.thumbnail}
                  placeholder={`${frame.thumbnail}?w=50`}
                  blurUp={true}
                  className={`w-full h-full ${frame.labeled ? '' : 'grayscale'}`}
                  alt={frame.id}
                />
                <div className={`absolute top-1 right-1 px-1 py-0.5 text-[9px] rounded ${
                  frame.labeled
                    ? 'bg-[#4CAF50]/80 text-white'
                    : 'bg-[#A39E9A]/80 text-white'
                }`}>
                  {frame.labeled ? '已标注' : '未标注'}
                </div>
              </div>
              <div className="p-1.5 flex justify-between items-center">
                <span className="font-mono text-[10px] text-[#E8E6E3]">{frame.id}</span>
                <span className="font-mono text-[9px] text-[#6B7280]">{frame.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DatasetSelectorModal