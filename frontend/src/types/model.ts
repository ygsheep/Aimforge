export interface ModelInfo {
  id: string
  name: string
  version: string
  framework: string
  path: string
  inputShape: [number, number, number, number]
  classes: string[]
  createdAt: string
  accuracy?: number
}

export interface ModelLoadRequest {
  modelId: string
  gpuId?: number
}

export interface ModelLoadResponse {
  success: boolean
  modelId: string
  loadTime: number
  memoryUsage: number
}