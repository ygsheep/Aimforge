export * from './capture'
export * from './label'
export * from './model'
export * from './inference'
export * from './llm'

export interface WSMessage {
  type: 'capture' | 'inference' | 'llm' | 'log' | 'error'
  action: string
  payload: any
  requestId: string
  timestamp: number
}

export interface WSResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  requestId: string
  timestamp: number
}