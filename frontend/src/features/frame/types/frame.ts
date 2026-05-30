// Frame 类型定义

export interface Frame {
  id: string
  index: number
  imageUrl: string
  thumbnailUrl?: string
  width: number
  height: number
  timestamp: number
  annotations: import('../../canvas/types/annotation').Annotation[]
  verified: boolean
  label?: string
}

export interface FrameGroup {
  id: string
  name: string
  frames: Frame[]
  createdAt: number
  updatedAt: number
}