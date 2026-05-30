import { apiGet, apiPost, apiPut, apiDelete } from '../api/client'

export interface LabelData {
  id?: string
  frame_id: string
  boxes: Array<{
    x: number
    y: number
    width: number
    height: number
    label: string
  }>
  project_id?: string
}

export interface LabelInfo extends LabelData {
  id: string
  created_at: string
  updated_at: string
}

export const labelApi = {
  /** 保存标注 */
  async save(data: LabelData): Promise<LabelInfo> {
    return apiPost<LabelInfo>('/api/label/save', data)
  },

  /** 获取标注 */
  async get(frameId: string): Promise<LabelInfo | null> {
    return apiGet<LabelInfo | null>(`/api/label/${frameId}`)
  },

  /** 列出标注 */
  async list(projectId?: string): Promise<LabelInfo[]> {
    const url = projectId ? `/api/label?project_id=${projectId}` : '/api/label'
    return apiGet<LabelInfo[]>(url)
  },

  /** 删除标注 */
  async delete(labelId: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/api/label/${labelId}`)
  },

  /** 更新标注 */
  async update(labelId: string, data: Partial<LabelData>): Promise<LabelInfo> {
    return apiPut<LabelInfo>(`/api/label/${labelId}`, data)
  },
}