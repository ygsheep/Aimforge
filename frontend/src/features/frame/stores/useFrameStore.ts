// Frame 状态管理

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Frame } from '../types'

export interface FrameState {
  // State
  frames: Frame[]
  selectedFrameId: string | null
  currentFrameIndex: number

  // Actions
  addFrame: (frame: Omit<Frame, 'id' | 'index'>) => void
  updateFrame: (id: string, updates: Partial<Frame>) => void
  deleteFrame: (id: string) => void
  selectFrame: (id: string | null) => void
  setCurrentFrameIndex: (index: number) => void
  clearFrames: () => void
}

export const useFrameStore = create<FrameState>()(
  devtools(
    persist(
      (set, get) => ({
        frames: [],
        selectedFrameId: null,
        currentFrameIndex: 0,

        addFrame: (frame) => {
          const id = `frame_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
          const currentFrames = get().frames
          set((state) => ({
            frames: [...state.frames, { ...frame, id, index: currentFrames.length }],
            selectedFrameId: id,
          }))
        },

        updateFrame: (id, updates) => {
          set((state) => ({
            frames: state.frames.map((frame) =>
              frame.id === id ? { ...frame, ...updates } : frame
            ),
          }))
        },

        deleteFrame: (id) => {
          set((state) => ({
            frames: state.frames.filter((frame) => frame.id !== id),
            selectedFrameId: state.selectedFrameId === id ? null : state.selectedFrameId,
          }))
        },

        selectFrame: (selectedFrameId) => set({ selectedFrameId }),

        setCurrentFrameIndex: (currentFrameIndex) => set({ currentFrameIndex }),

        clearFrames: () => set({ frames: [], selectedFrameId: null, currentFrameIndex: 0 }),
      }),
      { name: 'aimforge-frame-storage' }
    )
  )
)

// Selectors
export const useFrames = () => useFrameStore((s) => s.frames)
export const useSelectedFrameId = () => useFrameStore((s) => s.selectedFrameId)
export const useCurrentFrameIndex = () => useFrameStore((s) => s.currentFrameIndex)

export const useSelectedFrame = () => {
  const frames = useFrameStore((s) => s.frames)
  const selectedId = useFrameStore((s) => s.selectedFrameId)
  return frames.find((f) => f.id === selectedId) || null
}