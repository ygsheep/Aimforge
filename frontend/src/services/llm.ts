import { apiPost, apiGet } from '../api/client'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatResponse {
  message: ChatMessage
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export const llmApi = {
  /** 聊天 (非流式) */
  async chat(messages: ChatMessage[]): Promise<ChatResponse> {
    return apiPost<ChatResponse>('/api/llm/chat', { messages })
  },

  /** 流式聊天 */
  async chatStream(messages: ChatMessage[], onChunk: (chunk: string) => void): Promise<void> {
    const response = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8000'}/api/llm/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    while (reader) {
      const { done, value } = await reader.read()
      if (done) break
      const text = decoder.decode(value)
      onChunk(text)
    }
  },

  /** AI 建议标注 */
  async suggestLabels(imageData: string, detections: Array<{ label: string; confidence: number }>): Promise<string[]> {
    return apiPost<string[]>('/api/llm/suggest-labels', { image: imageData, detections })
  },

  /** 设置后端 */
  async setBackend(backend: string): Promise<{ message: string }> {
    return apiPost<{ message: string }>('/api/llm/backend', { backend })
  },

  /** 获取当前后端 */
  async getBackend(): Promise<{ backend: string }> {
    return apiGet<{ backend: string }>('/api/llm/backend')
  },
}