// 导出服务 - 使用原生 fetch 因为 api client 返回 JSON，而这里需要返回 Blob
import { getApiBase } from '../api/client'
import { logger } from '../utils/logger'

// 验证 API_BASE 可以正常获取
const _API_BASE = getApiBase()
logger.debug('Export API Base:', { apiBase: _API_BASE })

export interface ExportOptions {
  project_id: string
  train_ratio?: number
  include_images?: boolean
}

export const exportApi = {
  /** 导出数据集 */
  async export(format: string, options: ExportOptions): Promise<Blob> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8000'}/api/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ format, ...options }),
    })

    if (!response.ok) {
      throw new Error(`Export failed: HTTP ${response.status}`)
    }

    return response.blob()
  },

  /** 导出 YOLO 格式 */
  async exportYolo(projectId: string, trainRatio: number = 0.8): Promise<Blob> {
    return this.export('yolo', { project_id: projectId, train_ratio: trainRatio })
  },

  /** 导出 COCO 格式 */
  async exportCoco(projectId: string, trainRatio: number = 0.8): Promise<Blob> {
    return this.export('coco', { project_id: projectId, train_ratio: trainRatio })
  },

  /** 导出 VOC 格式 */
  async exportVoc(projectId: string, trainRatio: number = 0.8): Promise<Blob> {
    return this.export('voc', { project_id: projectId, train_ratio: trainRatio })
  },
}