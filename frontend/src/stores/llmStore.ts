import { create } from 'zustand'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

interface LLMState {
  messages: ChatMessage[]
  backend: 'llama.cpp' | 'openai' | 'deepseek' | 'glm'
  isStreaming: boolean
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  clearMessages: () => void
  setBackend: (backend: 'llama.cpp' | 'openai' | 'deepseek' | 'glm') => void
  setStreaming: (streaming: boolean) => void
}

export const llmStore = create<LLMState>((set) => ({
  messages: [],
  backend: 'llama.cpp',
  isStreaming: false,
  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        },
      ],
    })),
  clearMessages: () => set({ messages: [] }),
  setBackend: (backend) => set({ backend }),
  setStreaming: (isStreaming) => set({ isStreaming }),
}))