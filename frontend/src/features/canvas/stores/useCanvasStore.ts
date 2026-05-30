// Canvas 状态管理

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Annotation, AnnotationCategory } from '../types'

export interface CanvasState {
  // View state
  zoom: number
  panOffset: { x: number; y: number }
  selectedTool: 'select' | 'rect' | 'circle' | 'polygon'
  selectedAnnotationId: string | null

  // Data state
  imageUrl: string | null
  annotations: Annotation[]

  // Category selection
  selectedCategory: AnnotationCategory

  // Actions - View
  setZoom: (zoom: number) => void
  setPanOffset: (offset: { x: number; y: number }) => void
  setSelectedTool: (tool: CanvasState['selectedTool']) => void
  selectAnnotation: (id: string | null) => void

  // Actions - Data
  setImageUrl: (url: string | null) => void
  addAnnotation: (annotation: Omit<Annotation, 'id'>) => void
  updateAnnotation: (id: string, updates: Partial<Annotation>) => void
  deleteAnnotation: (id: string) => void
  setAnnotations: (annotations: Annotation[]) => void

  // Actions - Category
  setSelectedCategory: (category: AnnotationCategory) => void
}

export const useCanvasStore = create<CanvasState>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        zoom: 1,
        panOffset: { x: 0, y: 0 },
        selectedTool: 'select',
        selectedAnnotationId: null,
        imageUrl: null,
        annotations: [],
        selectedCategory: 'person',

        // View actions
        setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
        setPanOffset: (panOffset) => set({ panOffset }),
        setSelectedTool: (selectedTool) => set({ selectedTool, selectedAnnotationId: null }),
        selectAnnotation: (selectedAnnotationId) => set({ selectedAnnotationId }),

        // Data actions
        setImageUrl: (imageUrl) => set({ imageUrl }),
        addAnnotation: (annotation) => {
          const id = `ann_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
          set((state) => ({
            annotations: [...state.annotations, { ...annotation, id }],
          }))
        },
        updateAnnotation: (id, updates) => {
          set((state) => ({
            annotations: state.annotations.map((ann) =>
              ann.id === id ? { ...ann, ...updates } : ann
            ),
          }))
        },
        deleteAnnotation: (id) => {
          set((state) => ({
            annotations: state.annotations.filter((ann) => ann.id !== id),
            selectedAnnotationId: state.selectedAnnotationId === id ? null : state.selectedAnnotationId,
          }))
        },
        setAnnotations: (annotations) => set({ annotations }),

        // Category actions
        setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      }),
      { name: 'aimforge-canvas-storage' }
    )
  )
)

// Selectors for optimized re-renders
export const useCanvasZoom = () => useCanvasStore((s) => s.zoom)
export const useCanvasTool = () => useCanvasStore((s) => s.selectedTool)
export const useCanvasImageUrl = () => useCanvasStore((s) => s.imageUrl)
export const useCanvasAnnotations = () => useCanvasStore((s) => s.annotations)
export const useSelectedAnnotationId = () => useCanvasStore((s) => s.selectedAnnotationId)
export const useSelectedCategory = () => useCanvasStore((s) => s.selectedCategory)