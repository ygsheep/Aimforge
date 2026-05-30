import { apiPost, apiGet } from '../api/client'

export interface InferenceResult {
  boxes: Array<{
    x: number
    y: number
    width: number
    height: number
    label: string
    confidence: number
  }>
  labels: string[]
}

export const inferenceApi = {
  /** 运行推理 */
  async run(imageData: string): Promise<InferenceResult> {
    return apiPost<InferenceResult>('/api/inference/run', { image: imageData })
  },

  /** 批量推理 */
  async runBatch(images: string[]): Promise<InferenceResult[]> {
    return apiPost<InferenceResult[]>('/api/inference/run-batch', { images })
  },

  /** 设置置信度阈值 */
  async setThreshold(threshold: number): Promise<{ threshold: number }> {
    return apiPost<{ threshold: number }>('/api/inference/threshold', { threshold })
  },

  /** 获取当前阈值 */
  async getThreshold(): Promise<{ threshold: number }> {
    return apiGet<{ threshold: number }>('/api/inference/threshold')
  },
}