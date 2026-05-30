// Inference 类型定义

export interface InferenceConfig {
  confidenceThreshold: number  // 置信度阈值 0-1
  nmsThreshold: number         // NMS 重叠度阈值 0-1
}

export interface InferenceResult {
  id: string
  frameId: string
  annotations: import('../../canvas/types/annotation').Annotation[]
  inferenceTime: number  // ms
  timestamp: number
}

export interface InferenceStats {
  totalInferences: number
  avgInferenceTime: number
  lastInferenceTime: number
}