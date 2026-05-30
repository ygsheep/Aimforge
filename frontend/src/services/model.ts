import { apiGet, apiPost, apiDelete } from '../api/client'

export interface ModelInfo {
  id: string
  name: string
  path: string
  type: string
  size: number
  created_at: string
  status: 'loaded' | 'unloaded' | 'loading'
}

export const modelApi = {
  /** 列出模型 */
  async list(): Promise<ModelInfo[]> {
    return apiGet<ModelInfo[]>('/api/model/list')
  },

  /** 获取模型详情 */
  async get(modelId: string): Promise<ModelInfo> {
    return apiGet<ModelInfo>(`/api/model/${modelId}`)
  },

  /** 加载模型 */
  async load(modelId: string): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/api/model/load', { model_id: modelId })
  },

  /** 卸载模型 */
  async unload(): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/api/model/unload')
  },

  /** 删除模型 */
  async delete(modelId: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/api/model/${modelId}`)
  },

  /** 上传模型 */
  async upload(modelFile: File): Promise<ModelInfo> {
    const formData = new FormData()
    formData.append('model', modelFile)

    const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8000'}/api/model/upload`, {
      method: 'POST',
      body: formData,
    })

    const result = await response.json()
    if (result.code !== 0) {
      throw new Error(result.message || 'Upload failed')
    }
    return result.data
  },
}