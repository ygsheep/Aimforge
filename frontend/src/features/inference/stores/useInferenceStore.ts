// Inference 状态管理

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { InferenceConfig, InferenceStats } from '../types'

export interface InferenceState {
  // Config
  config: InferenceConfig

  // Status
  isRunning: boolean
  stats: InferenceStats
  currentModelName: string

  // Actions - Config
  setConfidenceThreshold: (threshold: number) => void
  setNmsThreshold: (threshold: number) => void

  // Actions - Status
  startInference: () => void
  stopInference: () => void
  updateStats: (stats: Partial<InferenceStats>) => void
  setCurrentModelName: (name: string) => void
}

export const useInferenceStore = create<InferenceState>()(
  devtools(
    persist(
      (set) => ({
        config: {
          confidenceThreshold: 0.65,
          nmsThreshold: 0.40,
        },
        isRunning: false,
        stats: {
          totalInferences: 0,
          avgInferenceTime: 0,
          lastInferenceTime: 0,
        },
        currentModelName: 'YOLOv8-Live',

        setConfidenceThreshold: (confidenceThreshold) =>
          set((state) => ({
            config: { ...state.config, confidenceThreshold: Math.max(0, Math.min(1, confidenceThreshold)) },
          })),

        setNmsThreshold: (nmsThreshold) =>
          set((state) => ({
            config: { ...state.config, nmsThreshold: Math.max(0, Math.min(1, nmsThreshold)) },
          })),

        startInference: () => set({ isRunning: true }),
        stopInference: () => set({ isRunning: false }),

        updateStats: (newStats) =>
          set((state) => ({
            stats: { ...state.stats, ...newStats },
          })),

        setCurrentModelName: (currentModelName) => set({ currentModelName }),
      }),
      { name: 'aimforge-inference-storage' }
    )
  )
)

// Selectors
export const useInferenceConfig = () => useInferenceStore((s) => s.config)
export const useIsInferenceRunning = () => useInferenceStore((s) => s.isRunning)
export const useInferenceStats = () => useInferenceStore((s) => s.stats)
export const useCurrentModelName = () => useInferenceStore((s) => s.currentModelName)