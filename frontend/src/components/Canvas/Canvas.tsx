import { useState, useRef, useEffect } from 'react'
import { Stage, Layer, Rect, Circle, Transformer, Image as KonvaImage } from 'react-konva'
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import useImage from 'use-image'

// 标注类型
export interface Annotation {
  id: string
  type: 'rect' | 'circle'
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  category: 'person' | 'enemy' | 'item' | 'radar'
  label?: string
  confidence?: number
}

// 类目颜色
const CATEGORY_COLORS = {
  person: '#4A90D9',
  enemy: '#E53935',
  item: '#FFC107',
  radar: '#4CAF50',
} as const

interface CanvasProps {
  imageUrl?: string
  annotations?: Annotation[]
  selectedAnnotationId?: string
  onSelectAnnotation?: (id: string | null) => void
  onAddAnnotation?: (annotation: Omit<Annotation, 'id'>) => void
  onUpdateAnnotation?: (id: string, updates: Partial<Annotation>) => void
  onDeleteAnnotation?: (id: string) => void
  tool?: 'select' | 'rect' | 'circle'
  selectedCategory?: 'person' | 'enemy' | 'item' | 'radar'
}

function URLImage({
  url,
  annotations,
  selectedId,
  onSelect,
  onChange,
}: {
  url: string
  annotations: Annotation[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (annotations: Annotation[]) => void
}) {
  const [image] = useImage(url)
  const stageRef = useRef<any>(null)
  const transformerRef = useRef<any>(null)
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 })
  const [scale, setScale] = useState(1)

  useEffect(() => {
    if (stageRef.current) {
      const stage = stageRef.current.getStage()
      const container = stage.container()
      setStageSize({
        width: container.offsetWidth || 800,
        height: container.offsetHeight || 600,
      })
    }
  }, [])

  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const node = stageRef.current.findOne(`#${selectedId}`)
      if (node) {
        transformerRef.current.nodes([node])
        transformerRef.current.getLayer().batchDraw()
      }
    }
  }, [selectedId])

  const handleZoom = (direction: 'in' | 'out') => {
    const scaleBy = 1.1
    const newScale = direction === 'in' ? scale * scaleBy : scale / scaleBy
    setScale(Math.max(0.1, Math.min(5, newScale)))
  }

  const handleFit = () => {
    setScale(1)
  }

  return (
    <div className="relative w-full h-full bg-surface-dim overflow-hidden">
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        scaleX={scale}
        scaleY={scale}
        onClick={(e) => {
          if (e.target === e.target.getStage()) {
            onSelect(null)
          }
        }}
        className="cursor-crosshair"
      >
        <Layer>
          {image && (
            <KonvaImage
              image={image}
              x={0}
              y={0}
              width={stageSize.width / scale}
              height={stageSize.height / scale}
            />
          )}
          {annotations.map((ann) => {
            const color = CATEGORY_COLORS[ann.category]
            const fill = color + '26' // 15% opacity

            if (ann.type === 'rect') {
              return (
                <Rect
                  key={ann.id}
                  id={ann.id}
                  x={ann.x}
                  y={ann.y}
                  width={ann.width || 0}
                  height={ann.height || 0}
                  stroke={color}
                  strokeWidth={2}
                  fill={fill}
                  draggable
                  onClick={() => onSelect(ann.id)}
                  onTap={() => onSelect(ann.id)}
                  onDragEnd={(e) => {
                    const idx = annotations.findIndex((a) => a.id === ann.id)
                    const newAnnotations = [...annotations]
                    newAnnotations[idx] = {
                      ...ann,
                      x: e.target.x(),
                      y: e.target.y(),
                    }
                    onChange(newAnnotations)
                  }}
                  onTransformEnd={(e) => {
                    const node = e.target
                    const idx = annotations.findIndex((a) => a.id === ann.id)
                    const newAnnotations = [...annotations]
                    newAnnotations[idx] = {
                      ...ann,
                      x: node.x(),
                      y: node.y(),
                      width: node.width() * node.scaleX(),
                      height: node.height() * node.scaleY(),
                    }
                    node.scaleX(1)
                    node.scaleY(1)
                    onChange(newAnnotations)
                  }}
                />
              )
            }

            if (ann.type === 'circle') {
              return (
                <Circle
                  key={ann.id}
                  id={ann.id}
                  x={ann.x}
                  y={ann.y}
                  radius={ann.radius || 0}
                  stroke={color}
                  strokeWidth={2}
                  fill={fill}
                  draggable
                  onClick={() => onSelect(ann.id)}
                  onTap={() => onSelect(ann.id)}
                  onDragEnd={(e) => {
                    const idx = annotations.findIndex((a) => a.id === ann.id)
                    const newAnnotations = [...annotations]
                    newAnnotations[idx] = {
                      ...ann,
                      x: e.target.x(),
                      y: e.target.y(),
                    }
                    onChange(newAnnotations)
                  }}
                />
              )
            }
            return null
          })}
          <Transformer
            ref={transformerRef}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox
              }
              return newBox
            }}
          />
        </Layer>
      </Stage>

      {/* 缩放控制 */}
      <div className="absolute bottom-4 right-4 flex gap-1 bg-surface-container rounded-sm p-1">
        <button
          className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm"
          onClick={() => handleZoom('out')}
          title="缩小"
        >
          <ZoomOut size={18} />
        </button>
        <span className="px-2 flex items-center text-body-xs text-on-surface-muted font-mono">
          {Math.round(scale * 100)}%
        </span>
        <button
          className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm"
          onClick={() => handleZoom('in')}
          title="放大"
        >
          <ZoomIn size={18} />
        </button>
        <button
          className="p-2 text-on-surface-muted hover:text-on-surface hover:bg-surface-tertiary rounded-sm"
          onClick={handleFit}
          title="适应窗口"
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  )
}

export function Canvas({
  imageUrl,
  annotations = [],
  selectedAnnotationId,
  onSelectAnnotation = () => {},
  onAddAnnotation: _onAddAnnotation = () => {},
  onUpdateAnnotation: _onUpdateAnnotation = () => {},
  onDeleteAnnotation: _onDeleteAnnotation = () => {},
  tool: _tool = 'select',
  selectedCategory: _selectedCategory = 'person',
}: CanvasProps) {
  const [currentAnnotations, setCurrentAnnotations] = useState<Annotation[]>(annotations)

  useEffect(() => {
    setCurrentAnnotations(annotations)
  }, [annotations])

  const handleAnnotationsChange = (newAnnotations: Annotation[]) => {
    setCurrentAnnotations(newAnnotations)
  }

  // 如果没有图片，显示占位符
  if (!imageUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-surface-dim">
        <div className="text-center">
          <div className="w-32 h-32 mx-auto mb-4 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
            <span className="text-4xl">🎮</span>
          </div>
          <h3 className="font-headline text-headline-lg text-on-surface mb-2">标注画布</h3>
          <p className="text-body-sm text-on-surface-muted">
            开始屏幕捕获或导入图片以开始标注
          </p>
        </div>
      </div>
    )
  }

  return (
    <URLImage
      url={imageUrl}
      annotations={currentAnnotations}
      selectedId={selectedAnnotationId || null}
      onSelect={onSelectAnnotation}
      onChange={handleAnnotationsChange}
    />
  )
}

export default Canvas