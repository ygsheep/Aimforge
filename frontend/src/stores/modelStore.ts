import { create } from 'zustand'

interface ModelInfo {
  id: string
  name: string
  path: string
  classes: string[]
  inputShape: [number, number, number, number]
  loaded: boolean
}

interface ModelState {
  models: ModelInfo[]
  currentModelId: string | null
  isLoading: boolean
  threshold: number
  addModel: (model: ModelInfo) => void
  removeModel: (id: string) => void
  setCurrentModel: (id: string | null) => void
  setLoading: (loading: boolean) => void
  setThreshold: (threshold: number) => void
}

export const modelStore = create<ModelState>((set) => ({
  models: [],
  currentModelId: null,
  isLoading: false,
  threshold: 0.5,
  addModel: (model) => set((state) => ({ models: [...state.models, model] })),
  removeModel: (id) =>
    set((state) => ({
      models: state.models.filter((m) => m.id !== id),
      currentModelId: state.currentModelId === id ? null : state.currentModelId,
    })),
  setCurrentModel: (currentModelId) => set({ currentModelId }),
  setLoading: (isLoading) => set({ isLoading }),
  setThreshold: (threshold) => set({ threshold }),
}))