export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

export interface ChatRequest {
  messages: ChatMessage[]
  temperature?: number
  maxTokens?: number
}

export interface LabelSuggestion {
  className: string
  confidence: number
  reason: string
}

export type LLMBackend = 'llama.cpp' | 'openai' | 'deepseek' | 'glm'