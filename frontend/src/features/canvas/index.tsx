// Canvas 模块导出

export { Canvas } from './components/Canvas'
export { CanvasToolbar } from './components/CanvasToolbar'
export { useCanvasStore } from './stores/useCanvasStore'
export { useCanvasZoom, useCanvasTool, useCanvasImageUrl, useCanvasAnnotations, useSelectedAnnotationId, useSelectedCategory } from './stores/useCanvasStore'
export type { CanvasState } from './stores/useCanvasStore'
export type { Annotation, AnnotationCategory, AnnotationType } from './types/annotation'
export { CATEGORY_COLORS, getCategoryFill } from './types/annotation'