export interface LabelObject {
  id: string
  type: 'rect' | 'circle'
  classId: string
  className: string
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  cx?: number
  cy?: number
  rotation?: number
  verified: boolean
}

export interface LabelClass {
  id: string
  name: string
  color: string
}

export interface LabelProject {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  frameCount: number
}

export interface LabelTool {
  type: 'rect' | 'circle' | 'polygon' | 'point'
  currentClass: string
  strokeColor: string
  fillColor: string
  strokeWidth: number
}