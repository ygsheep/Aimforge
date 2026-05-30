export interface Detection {
  id: string
  classId: string
  className: string
  confidence: number
  x: number
  y: number
  width: number
  height: number
}

export interface InferenceResult {
  frameId: string
  timestamp: number
  detections: Detection[]
  inferenceTime: number
}

export interface InferenceConfig {
  confidenceThreshold: number
  nmsThreshold: number
  maxDetections: number
}