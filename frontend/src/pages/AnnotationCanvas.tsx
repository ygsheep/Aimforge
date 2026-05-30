/**
 * AimForge - 标注画布页面 (Stitch Design)
 * 基于设计系统生成
 */
import { useState, useEffect } from 'react'

import { DatasetSelectorModal } from '../components/DatasetSelectorModal'
import { LazyImage } from '../components/LazyImage'
import { Canvas } from '../features/canvas/components/Canvas'
import { useCanvasStore } from '../features/canvas/stores'

// 动画样式
const animationStyles = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
  }
  @keyframes breathe {
    0%, 100% { box-shadow: 0 0 0 0 rgba(217, 119, 87, 0.4); }
    50% { box-shadow: 0 0 0 8px rgba(217, 119, 87, 0); }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
  }
  .animate-fade-in { animation: fadeIn 0.3s ease-out; }
  .animate-pulse-slow { animation: pulse 2s ease-in-out infinite; }
  .animate-breathe { animation: breathe 2s ease-in-out infinite; }
  .animate-scale-in { animation: scaleIn 0.2s ease-out; }
  .hover-scale:hover { transform: scale(1.02); }
`

// 类型定义
interface Tool {
  id: string
  icon: string
  label: string
  shortcut?: string
}

interface Label {
  name: string
  color: string
  count: number
  shortcut: string
  category: 'person' | 'enemy' | 'item' | 'radar'
}

// 设计系统颜色
const colors = {
  surface: '#131312',
  surfaceContainer: '#20201e',
  primary: '#d97757',
  border: '#3D3B39',
  onSurface: '#E8E6E3',
  onSurfaceMuted: '#A39E9A',
  enemy: '#E53935',
  person: '#4A90D9',
  radar: '#4CAF50',
  item: '#FFC107',
}

// 工具栏配置
const tools: Tool[] = [
  { id: 'select', icon: 'pan_tool', label: '选择', shortcut: 'V' },
  { id: 'rect', icon: 'check_box_outline_blank', label: '矩形', shortcut: 'R' },
  { id: 'circle', icon: 'radio_button_unchecked', label: '圆形', shortcut: 'C' },
  { id: 'poly', icon: 'hexagon', label: '多边形', shortcut: 'P' },
  { id: 'zoom', icon: 'zoom_in', label: '缩放', shortcut: '滚轮' },
  { id: 'pan', icon: 'pan_tool', label: '平移', shortcut: '空格+拖' },
]

// 默认标签
const defaultLabels: Label[] = [
  { name: '敌人', color: colors.enemy, count: 1240, shortcut: 'E', category: 'enemy' },
  { name: '友方', color: colors.person, count: 852, shortcut: 'F', category: 'person' },
  { name: '雷达图标', color: colors.radar, count: 3412, shortcut: 'R', category: 'radar' },
  { name: '武器', color: colors.item, count: 618, shortcut: 'W', category: 'item' },
]

// ===================== 组件 =====================

// 1. 悬浮工具栏组件
function FloatingToolbar({ activeTool, onToolChange }: { activeTool: string; onToolChange: (id: string) => void }) {
  return (
    <div className="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col gap-0.5 p-1 bg-[#20201e]/95 backdrop-blur-md border border-[#3D3B39] rounded-lg z-20">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolChange(tool.id)}
          className={`w-7 h-7 flex items-center justify-center rounded transition-all duration-200 relative group ${
            activeTool === tool.id
              ? 'bg-[#d97757] text-white'
              : 'hover:bg-[#393937] text-[#A39E9A]'
          }`}
          title={tool.label}
        >
          <span className="material-symbols-outlined text-[14px]">{tool.icon}</span>
        </button>
      ))}
    </div>
  )
}

// 2. 标签管理面板组件
function LabelManagementPanel({ onAddClick }: { onAddClick?: () => void }) {
  const labels = defaultLabels
  const setSelectedCategory = useCanvasStore((s) => s.setSelectedCategory)
  const selectedCategory = useCanvasStore((s) => s.selectedCategory)

  const handleLabelClick = (category: string) => {
    setSelectedCategory(category as any)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 flex items-center justify-between border-b border-[#3D3B39] flex-shrink-0">
        <h2 className="font-bold text-[10px] tracking-widest uppercase text-[#d97757]">
          标签管理
        </h2>
        <button
          onClick={onAddClick}
          className="text-sm hover:text-[#d97757] transition-colors w-5 h-5 flex items-center justify-center rounded hover:bg-[#393937]"
        >
          <span className="material-symbols-outlined text-[14px]">add</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
        {labels.map((label, idx) => (
          <div
            key={idx}
            onClick={() => handleLabelClick(label.category)}
            className={`flex items-center justify-between p-2 rounded border transition-all cursor-pointer group ${
              selectedCategory === label.category
                ? 'bg-[#d97757]/20 border-[#d97757]/50'
                : 'bg-[#20201e] border-transparent hover:border-[#d97757]/30'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color }} />
              <span className="text-xs text-[#E8E6E3]">{label.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono bg-[#393937] px-1 py-0.5 rounded text-[#A39E9A]">
                {label.shortcut}
              </span>
              <span className="text-[10px] text-[#A39E9A] font-mono">{label.count}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// 3. 推理控制面板组件
function InferenceControlPanel({ onOpenDatasetSelector }: { onOpenDatasetSelector: () => void }) {
  const [confidence, setConfidence] = useState(0.65)
  const [nms, setNms] = useState(0.40)
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0)

  // 最近帧数据
  const recentFrames = [
    { id: 'FRM_0821', thumbnail: 'https://picsum.photos/seed/frame1/640/360', labeled: true },
    { id: 'FRM_0822', thumbnail: 'https://picsum.photos/seed/frame2/640/360', labeled: false },
    { id: 'FRM_0823', thumbnail: 'https://picsum.photos/seed/frame3/640/360', labeled: true },
    { id: 'FRM_0824', thumbnail: 'https://picsum.photos/seed/frame4/640/360', labeled: true },
    { id: 'FRM_0825', thumbnail: 'https://picsum.photos/seed/frame5/640/360', labeled: false },
  ]

  const goToPrev = () => {
    setCurrentFrameIndex(prev => (prev > 0 ? prev - 1 : recentFrames.length - 1))
  }

  const goToNext = () => {
    setCurrentFrameIndex(prev => (prev < recentFrames.length - 1 ? prev + 1 : 0))
  }

  const currentFrame = recentFrames[currentFrameIndex]

  return (
    <div className="flex flex-col h-full bg-[#20201e]/50">
      {/* 最近捕捉区域 */}
      <div className="flex flex-col flex-1 min-h-0 border-b border-[#3D3B39]">
        <div className="px-3 py-2 border-b border-[#3D3B39] flex items-center justify-between flex-shrink-0">
          <h2 className="font-bold text-[10px] tracking-widest uppercase text-[#d97757]">最近捕捉</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={onOpenDatasetSelector}
              className="px-2 py-0.5 rounded border border-[#d97757]/40 text-[#d97757] hover:bg-[#d97757]/10 transition-colors text-[10px]"
            >
              选择其他
            </button>
            <button className="text-[#A39E9A] hover:text-[#d97757] transition-colors">
              <span className="material-symbols-outlined text-[14px]">history</span>
            </button>
          </div>
        </div>
        <div className="flex-1 p-2 relative group min-h-0">
          {/* 当前帧显示 */}
          <div className="w-full h-full bg-[#2a2a28] border border-[#3D3B39] rounded overflow-hidden">
            <LazyImage
              src={currentFrame.thumbnail}
              placeholder={`${currentFrame.thumbnail}?w=50`}
              blurUp={true}
              className={`w-full h-full ${currentFrame.labeled ? '' : 'grayscale'}`}
              alt={currentFrame.id}
            />
            {/* 帧编号 */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 bg-black/60 px-2 py-0.5 rounded text-[10px] text-[#A39E9A] font-mono">
              {currentFrame.id}
            </div>
          </div>

          {/* 左右切换按钮 - 悬浮显示 */}
          <button
            onClick={goToPrev}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center bg-black/60 rounded-full text-[#d97757] hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
          </button>
          <button
            onClick={goToNext}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center bg-black/60 rounded-full text-[#d97757] hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>
      </div>

      {/* 推理控制区域 */}
      <div className="flex-1 p-2 space-y-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[9px]">
            <span className="text-[#A39E9A]">置信度阈值</span>
            <span className="font-mono text-[#d97757]">{confidence.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={confidence}
            onChange={(e) => setConfidence(parseFloat(e.target.value))}
            className="w-full accent-[#d97757] h-0.5 bg-[#393937] rounded appearance-none cursor-pointer"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[9px]">
            <span className="text-[#A39E9A]">NMS 重叠度</span>
            <span className="font-mono text-[#d97757]">{nms.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={nms}
            onChange={(e) => setNms(parseFloat(e.target.value))}
            className="w-full accent-[#d97757] h-0.5 bg-[#393937] rounded appearance-none cursor-pointer"
          />
        </div>
        <div className="grid grid-cols-1 gap-1 pt-1">
          <button className="w-full bg-[#d97757] hover:bg-[#e38866] text-white py-1 rounded text-[10px] font-medium transition-all flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-[12px]">play_arrow</span>
            执行推理
          </button>
          <button className="w-full bg-[#393937] hover:bg-[#4d4b49] text-white py-1 rounded text-[10px] font-medium transition-all border border-[#3D3B39] flex items-center justify-center gap-1">
            <span className="material-symbols-outlined text-[12px]">save</span>
            导出标签
          </button>
        </div>
      </div>
    </div>
  )
}

// ===================== 主组件 =====================

export function AnnotationCanvas() {
  const [loaded, setLoaded] = useState(false)
  const [datasetSelectorOpen, setDatasetSelectorOpen] = useState(false)
  const [selectedDataset, setSelectedDataset] = useState<string | null>('FRM_0821')
  const [labelPanelHeight, setLabelPanelHeight] = useState(200)
  const [isDragging, setIsDragging] = useState(false)

  // Canvas store
  const setSelectedTool = useCanvasStore((s) => s.setSelectedTool)
  const setSelectedCategory = useCanvasStore((s) => s.setSelectedCategory)
  const selectedCategory = useCanvasStore((s) => s.selectedCategory)

  // 本地工具状态
  const [activeTool, setActiveToolLocal] = useState<'select' | 'rect' | 'circle' | 'polygon'>('rect')

  // 同步工具到 store
  const handleToolChange = (tool: string) => {
    const toolType = tool as 'select' | 'rect' | 'circle' | 'polygon'
    setActiveToolLocal(toolType)
    setSelectedTool(toolType)
  }

  // 设置默认测试图片
  const setImageUrl = useCanvasStore((s) => s.setImageUrl)
  useEffect(() => {
    // 设置一个测试图片
    setImageUrl('https://lh3.googleusercontent.com/aida-public/AB6AXuCkjLTlwPcphfLSjaGQe3SMhTVYrbP4EMGhh0ew3D_rL3QNg4l-21CHQFWIBcKYWvafR9NBUpgcFeq3vo1A5o3cyHJgDmxrfsN_Mku3ZgDknIQdz-y2xbeopcwlaTkbPkMbeUdRx4V2_GDJhNzQaJl-CW-LN9h4dii-yl5_I_ByiKm6QM0h8gDUOKOFBrzkFitAMI5otaBv9TNnhJEYS5x7C1lg0MxzasvBtGd5r-aG5eId66YbIJUV85-Zqige-Gd-c7E_BhYkUrjp')
    setLoaded(true)
  }, [])

  // 拖拽调整高度
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    const startY = e.clientY
    const startHeight = labelPanelHeight
    const rightPanel = document.getElementById('right-panel')
    const panelRect = rightPanel?.getBoundingClientRect()
    const panelHeight = panelRect?.height || 400

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY
      const newHeight = Math.max(80, Math.min(panelHeight - 80, startHeight + deltaY))
      setLabelPanelHeight(newHeight)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (
    <>
      <style>{animationStyles}</style>
      <div className={`flex h-full w-full overflow-hidden bg-[#131312] text-[#E8E6E3] font-sans selection:bg-[#d97757]/30 ${loaded ? 'animate-fade-in' : ''}`}>
      {/* 主容器 */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* 主画布区域 */}
        <main className="flex-1 relative bg-[#0e0e0d] flex items-center justify-center p-6 overflow-hidden">
          {/* 网格背景 */}
          <div
            className="absolute inset-0 opacity-[0.08] pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#3D3B39 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
          />

          {/* 画布内容 - Konva Canvas */}
          <div className="relative max-w-full max-h-full shadow-2xl rounded overflow-hidden border border-[#3D3B39] bg-[#0e0e0d]">
            <Canvas />
          </div>

          {/* 悬浮工具栏 */}
          <FloatingToolbar activeTool={activeTool} onToolChange={handleToolChange} />
        </main>
      </div>

      {/* 右侧面板 */}
      <aside id="right-panel" className="w-[200px] flex-shrink-0 flex flex-col border-l border-[#3D3B39] bg-[#1c1c1a] overflow-hidden">
        {/* 标签管理面板 */}
        <div style={{ height: `${labelPanelHeight}px` }} className="flex-shrink-0 overflow-hidden">
          <LabelManagementPanel />
        </div>

        {/* 拖拽分隔条 */}
        <div
          className={`h-1 cursor-row-resize hover:bg-[#d97757] transition-colors flex-shrink-0 ${
            isDragging ? 'bg-[#d97757]' : 'bg-[#3D3B39]'
          }`}
          onMouseDown={handleMouseDown}
        />

        {/* 推理控制面板 */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <InferenceControlPanel onOpenDatasetSelector={() => setDatasetSelectorOpen(true)} />
        </div>
      </aside>

      {/* 数据集选择弹窗 */}
      <DatasetSelectorModal
        isOpen={datasetSelectorOpen}
        onClose={() => setDatasetSelectorOpen(false)}
        onSelect={(id) => setSelectedDataset(id)}
      />
    </div>
    </>
  )
}

export default AnnotationCanvas