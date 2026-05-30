// Label 状态管理

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Label } from '../types'
import { DEFAULT_LABELS } from '../types'

export interface LabelState {
  // State
  labels: Label[]
  selectedLabelId: string | null

  // Actions
  addLabel: (label: Omit<Label, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateLabel: (id: string, updates: Partial<Label>) => void
  deleteLabel: (id: string) => void
  selectLabel: (id: string | null) => void
  resetToDefault: () => void
}

export const useLabelStore = create<LabelState>()(
  devtools(
    persist(
      (set) => {
        // 初始化默认标签
        const now = Date.now()
        const initialLabels: Label[] = DEFAULT_LABELS.map((label, index) => ({
          ...label,
          id: `label_${index}`,
          createdAt: now,
          updatedAt: now,
        }))

        return {
          labels: initialLabels,
          selectedLabelId: 'label_0', // 默认选中第一个

          addLabel: (label) => {
            const now = Date.now()
            const id = `label_${now}_${Math.random().toString(36).slice(2, 9)}`
            set((state) => ({
              labels: [...state.labels, { ...label, id, createdAt: now, updatedAt: now }],
            }))
          },

          updateLabel: (id, updates) => {
            set((state) => ({
              labels: state.labels.map((label) =>
                label.id === id ? { ...label, ...updates, updatedAt: Date.now() } : label
              ),
            }))
          },

          deleteLabel: (id) => {
            set((state) => ({
              labels: state.labels.filter((label) => label.id !== id),
              selectedLabelId: state.selectedLabelId === id ? null : state.selectedLabelId,
            }))
          },

          selectLabel: (selectedLabelId) => set({ selectedLabelId }),

          resetToDefault: () => {
            const now = Date.now()
            const defaultLabels: Label[] = DEFAULT_LABELS.map((label, index) => ({
              ...label,
              id: `label_${index}`,
              createdAt: now,
              updatedAt: now,
            }))
            set({ labels: defaultLabels, selectedLabelId: 'label_0' })
          },
        }
      },
      { name: 'aimforge-label-storage' }
    )
  )
)

// Selectors
export const useLabels = () => useLabelStore((s) => s.labels)
export const useSelectedLabelId = () => useLabelStore((s) => s.selectedLabelId)
export const useSelectedLabel = () => {
  const labels = useLabelStore((s) => s.labels)
  const selectedId = useLabelStore((s) => s.selectedLabelId)
  return labels.find((l) => l.id === selectedId) || null
}