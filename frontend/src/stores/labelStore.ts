import { create } from 'zustand'

interface LabelObject {
  id: string
  type: 'rect' | 'circle'
  classId: string
  className: string
  x: number
  y: number
  width?: number
  height?: number
  radius?: number
  cx?: number
  cy?: number
  rotation?: number
  verified: boolean
}

interface LabelClass {
  id: string
  name: string
  color: string
}

interface LabelState {
  objects: LabelObject[]
  classes: LabelClass[]
  selectedId: string | null
  currentTool: 'rect' | 'circle' | 'select'
  currentClassId: string
  addObject: (obj: LabelObject) => void
  updateObject: (id: string, updates: Partial<LabelObject>) => void
  deleteObject: (id: string) => void
  setSelectedId: (id: string | null) => void
  setCurrentTool: (tool: 'rect' | 'circle' | 'select') => void
  setCurrentClassId: (classId: string) => void
  addClass: (cls: LabelClass) => void
  updateClass: (id: string, updates: Partial<LabelClass>) => void
  deleteClass: (id: string) => void
  clearObjects: () => void
}

export const labelStore = create<LabelState>((set) => ({
  objects: [],
  classes: [
    { id: 'person', name: 'Person', color: '#4A90D9' },
    { id: 'radar', name: 'Radar', color: '#4CAF50' },
    { id: 'enemy', name: 'Enemy', color: '#E53935' },
    { id: 'item', name: 'Item', color: '#FFC107' },
  ],
  selectedId: null,
  currentTool: 'rect',
  currentClassId: 'person',
  addObject: (obj) => set((state) => ({ objects: [...state.objects, obj] })),
  updateObject: (id, updates) =>
    set((state) => ({
      objects: state.objects.map((obj) =>
        obj.id === id ? { ...obj, ...updates } : obj
      ),
    })),
  deleteObject: (id) =>
    set((state) => ({
      objects: state.objects.filter((obj) => obj.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),
  setSelectedId: (selectedId) => set({ selectedId }),
  setCurrentTool: (currentTool) => set({ currentTool }),
  setCurrentClassId: (currentClassId) => set({ currentClassId }),
  addClass: (cls) => set((state) => ({ classes: [...state.classes, cls] })),
  updateClass: (id, updates) =>
    set((state) => ({
      classes: state.classes.map((cls) =>
        cls.id === id ? { ...cls, ...updates } : cls
      ),
    })),
  deleteClass: (id) =>
    set((state) => ({
      classes: state.classes.filter((cls) => cls.id !== id),
    })),
  clearObjects: () => set({ objects: [], selectedId: null }),
}))