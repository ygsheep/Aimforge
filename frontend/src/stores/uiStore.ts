import { create } from 'zustand'

interface UIState {
  rightPanelWidth: number
  debugPanelOpen: boolean
  windowPickerOpen: boolean
  settingsOpen: boolean
  setRightPanelWidth: (width: number) => void
  toggleDebugPanel: () => void
  setWindowPickerOpen: (open: boolean) => void
  setSettingsOpen: (open: boolean) => void
}

export const uiStore = create<UIState>((set) => ({
  rightPanelWidth: 280,
  debugPanelOpen: false,
  windowPickerOpen: false,
  settingsOpen: false,
  setRightPanelWidth: (rightPanelWidth) => set({ rightPanelWidth }),
  toggleDebugPanel: () => set((state) => ({ debugPanelOpen: !state.debugPanelOpen })),
  setWindowPickerOpen: (windowPickerOpen) => set({ windowPickerOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
}))