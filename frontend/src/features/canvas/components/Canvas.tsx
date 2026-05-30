// Canvas 主组件

import { useState, useRef, useEffect } from 'react'
import { Stage, Layer, Rect, Circle, Transformer, Image as KonvaImage, Line } from 'react-konva'
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import useImage from 'use-image'

import { useCanvasStore } from '../stores'
import type { Annotation, AnnotationType, AnnotationCategory } from '../types'
import { CATEGORY_COLORS } from '../types'

// 内部组件：显示图片和标注
function URLImage({
  url,
  annotations,
  selectedId,
  onSelect,
  onChange,
  selectedTool,
  selectedCategory,
  addAnnotation,
}: {
  url: string
  annotations: Annotation[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (annotations: Annotation[]) => void
  selectedTool: 'select' | 'rect' | 'circle' | 'polygon'
  selectedCategory: AnnotationCategory
  addAnnotation: (annotation: Omit<Annotation, 'id'>) => void
}) {
  const [image] = useImage(url)
  const stageRef = useRef<any>(null)
  const transformerRef = useRef<any>(null)
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 })
  const [scale, setScale] = useState(1)

  // 绘制状态
  const [isDrawing, setIsDrawing] = useState(false)
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null)
  const [currentShape, setCurrentShape] = useState<Partial<Annotation> | null>(null)
  const [polygonPoints, setPolygonPoints] = useState<number[]>([])

  const setZoom = useCanvasStore((s) => s.setZoom)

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

  // 获取相对于图片的坐标
  const getRelativePointerPosition = () => {
    const stage = stageRef.current?.getStage()
    if (!stage) return null
    const pointerPos = stage.getPointerPosition()
    if (!pointerPos) return null
    return {
      x: pointerPos.x / scale,
      y: pointerPos.y / scale,
    }
  }

  // 鼠标按下 - 开始绘制
  const handleMouseDown = (e: any) => {
    // 如果选择工具是 select，不绘制
    if (selectedTool === 'select') return

    // 点击空白区域才绘制
    if (e.target !== e.target.getStage() && e.target.attrs.id) return

    const pos = getRelativePointerPosition()
    if (!pos) return

    setIsDrawing(true)
    setStartPoint(pos)

    if (selectedTool === 'polygon') {
      // 多边形：添加点
      setPolygonPoints(prev => [...prev, pos.x, pos.y])
    } else if (selectedTool === 'rect') {
      setCurrentShape({
        type: 'rect',
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        category: selectedCategory,
      })
    } else if (selectedTool === 'circle') {
      setCurrentShape({
        type: 'circle',
        x: pos.x,
        y: pos.y,
        radius: 0,
        category: selectedCategory,
      })
    }
  }

  // 鼠标移动 - 实时更新预览
  const handleMouseMove = (e: any) => {
    if (!isDrawing || !startPoint) return
    if (selectedTool === 'polygon') return // 多边形不在 move 中处理

    const pos = getRelativePointerPosition()
    if (!pos) return

    if (selectedTool === 'rect') {
      const width = pos.x - startPoint.x
      const height = pos.y - startPoint.y
      setCurrentShape({
        type: 'rect',
        x: width > 0 ? startPoint.x : pos.x,
        y: height > 0 ? startPoint.y : pos.y,
        width: Math.abs(width),
        height: Math.abs(height),
        category: selectedCategory,
      })
    } else if (selectedTool === 'circle') {
      const dx = pos.x - startPoint.x
      const dy = pos.y - startPoint.y
      const radius = Math.sqrt(dx * dx + dy * dy)
      setCurrentShape({
        type: 'circle',
        x: startPoint.x,
        y: startPoint.y,
        radius,
        category: selectedCategory,
      })
    }
  }

  // 鼠标抬起 - 完成绘制
  const handleMouseUp = () => {
    if (!isDrawing) return

    if (selectedTool === 'rect' && currentShape && currentShape.width && currentShape.height) {
      if (currentShape.width > 5 && currentShape.height > 5) {
        addAnnotation({
          type: 'rect',
          x: currentShape.x || 0,
          y: currentShape.y || 0,
          width: currentShape.width,
          height: currentShape.height,
          category: currentShape.category || selectedCategory,
        })
      }
    } else if (selectedTool === 'circle' && currentShape && currentShape.radius) {
      if (currentShape.radius > 5) {
        addAnnotation({
          type: 'circle',
          x: currentShape.x || 0,
          y: currentShape.y || 0,
          radius: currentShape.radius,
          category: currentShape.category || selectedCategory,
        })
      }
    }

    setIsDrawing(false)
    setStartPoint(null)
    setCurrentShape(null)
  }

  // 双击完成多边形
  const handleDblClick = () => {
    if (selectedTool === 'polygon' && polygonPoints.length >= 6) {
      addAnnotation({
        type: 'polygon',
        x: 0,
        y: 0,
        points: polygonPoints,
        category: selectedCategory,
      })
      setPolygonPoints([])
      setIsDrawing(false)
    }
  }

  const handleZoom = (direction: 'in' | 'out') => {
    const scaleBy = 1.1
    const newScale = direction === 'in' ? scale * scaleBy : scale / scaleBy
    setScale(Math.max(0.1, Math.min(5, newScale)))
    setZoom(newScale)
  }

  const handleFit = () => {
    setScale(1)
    setZoom(1)
  }

  const color = CATEGORY_COLORS[selectedCategory]
  const fill = color + '26'

  return (
    <div className="relative w-full h-full bg-surface-dim overflow-hidden">
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        scaleX={scale}
        scaleY={scale}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDblClick={handleDblClick}
        onClick={(e) => {
          if (e.target === e.target.getStage()) {
            onSelect(null)
          }
        }}
        className={selectedTool === 'select' ? 'cursor-default' : 'cursor-crosshair'}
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

          {/* 绘制中的形状预览 */}
          {isDrawing && currentShape && currentShape.type === 'rect' && (
            <Rect
              x={currentShape.x}
              y={currentShape.y}
              width={currentShape.width || 0}
              height={currentShape.height || 0}
              stroke={color}
              strokeWidth={2}
              fill={fill}
              dash={[5, 5]}
            />
          )}

          {isDrawing && currentShape && currentShape.type === 'circle' && (
            <Circle
              x={currentShape.x}
              y={currentShape.y}
              radius={currentShape.radius || 0}
              stroke={color}
              strokeWidth={2}
              fill={fill}
              dash={[5, 5]}
            />
          )}

          {/* 多边形绘制中的线 */}
          {selectedTool === 'polygon' && polygonPoints.length > 0 && (
            <Line
              points={polygonPoints}
              stroke={color}
              strokeWidth={2}
              dash={[5, 5]}
              closed={false}
            />
          )}

          {/* 已有标注 */}
          {annotations.map((ann) => {
            const annColor = CATEGORY_COLORS[ann.category]
            const annFill = annColor + '26'

            if (ann.type === 'rect') {
              return (
                <Rect
                  key={ann.id}
                  id={ann.id}
                  x={ann.x}
                  y={ann.y}
                  width={ann.width || 0}
                  height={ann.height || 0}
                  stroke={annColor}
                  strokeWidth={2}
                  fill={annFill}
                  draggable={selectedTool === 'select'}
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
                  stroke={annColor}
                  strokeWidth={2}
                  fill={annFill}
                  draggable={selectedTool === 'select'}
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

            if (ann.type === 'polygon' && ann.points) {
              return (
                <Line
                  key={ann.id}
                  id={ann.id}
                  points={ann.points}
                  stroke={annColor}
                  strokeWidth={2}
                  fill={annFill}
                  closed
                  draggable={selectedTool === 'select'}
                  onClick={() => onSelect(ann.id)}
                  onDragEnd={(e) => {
                    const idx = annotations.findIndex((a) => a.id === ann.id)
                    const newAnnotations = [...annotations]
                    // 多边形拖拽需要特殊处理
                    const node = e.target
                    const newPoints: number[] = []
                    for (let i = 0; i < (ann.points?.length || 0); i += 2) {
                      newPoints.push((ann.points[i] || 0) + node.x(), (ann.points[i + 1] || 0) + node.y())
                    }
                    newAnnotations[idx] = {
                      ...ann,
                      x: 0,
                      y: 0,
                      points: newPoints,
                    }
                    node.x(0)
                    node.y(0)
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

// Canvas 主组件
export function Canvas() {
  const imageUrl = useCanvasStore((s) => s.imageUrl)
  const annotations = useCanvasStore((s) => s.annotations)
  const selectedAnnotationId = useCanvasStore((s) => s.selectedAnnotationId)
  const selectAnnotation = useCanvasStore((s) => s.selectAnnotation)
  const setAnnotations = useCanvasStore((s) => s.setAnnotations)
  const selectedTool = useCanvasStore((s) => s.selectedTool)
  const selectedCategory = useCanvasStore((s) => s.selectedCategory)
  const addAnnotation = useCanvasStore((s) => s.addAnnotation)
  const deleteAnnotation = useCanvasStore((s) => s.deleteAnnotation)

  const [currentAnnotations, setCurrentAnnotations] = useState<Annotation[]>(annotations)

  useEffect(() => {
    setCurrentAnnotations(annotations)
  }, [annotations])

  // 键盘删除事件
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedAnnotationId) {
        deleteAnnotation(selectedAnnotationId)
        selectAnnotation(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedAnnotationId, deleteAnnotation, selectAnnotation])

  const handleAnnotationsChange = (newAnnotations: Annotation[]) => {
    setCurrentAnnotations(newAnnotations)
    setAnnotations(newAnnotations)
  }

  // 如果没有图片，显示占位符
  if (!imageUrl) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-surface-dim">
        <div className="text-center">
          <div className="w-32 h-32 mx-auto mb-4 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
            <span className="text-4xl">image</span>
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
      onSelect={selectAnnotation}
      onChange={handleAnnotationsChange}
      selectedTool={selectedTool}
      selectedCategory={selectedCategory}
      addAnnotation={addAnnotation}
    />
  )
}

export default Canvas