// 标注类型定义

export type AnnotationCategory = 'person' | 'enemy' | 'item' | 'radar'

export type AnnotationType = 'rect' | 'circle' | 'polygon'

export interface Annotation {
  id: string
  type: AnnotationType
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  points?: number[] // for polygon
  category: AnnotationCategory
  label?: string
  confidence?: number
  verified?: boolean
}

// 类目颜色映射
export const CATEGORY_COLORS: Record<AnnotationCategory, string> = {
  person: '#4A90D9',
  enemy: '#E53935',
  item: '#FFC107',
  radar: '#4CAF50',
} as const

// 获取带透明度的填充色
export function getCategoryFill(category: AnnotationCategory, opacity = 0.15): string {
  const color = CATEGORY_COLORS[category]
  // 将 hex 转换为 rgba
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}