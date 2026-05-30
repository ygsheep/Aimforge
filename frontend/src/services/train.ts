import { apiPost, apiGet } from '../api/client'

export interface TrainConfig {
  project_id: string
  model_type: string
  epochs?: number
  batch_size?: number
  learning_rate?: number
}

export interface TrainStatus {
  running: boolean
  progress: number
  current_epoch?: number
  total_epochs?: number
  loss?: number
  metrics?: Record<string, number>
}

export const trainApi = {
  /** 开始训练 */
  async start(config: TrainConfig): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/api/train/start', config)
  },

  /** 停止训练 */
  async stop(): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/api/train/stop')
  },

  /** 获取训练状态 */
  async status(): Promise<TrainStatus> {
    return apiGet<TrainStatus>('/api/train/status')
  },

  /** 获取训练日志 */
  async getLogs(): Promise<string> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8000'}/api/train/logs`)
    return response.text()
  },
}