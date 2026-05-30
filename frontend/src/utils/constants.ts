export const FPS_OPTIONS = [1, 30, 60] as const

export const DEFAULT_CONFIDENCE_THRESHOLD = 0.5
export const DEFAULT_NMS_THRESHOLD = 0.45
export const DEFAULT_MAX_DETECTIONS = 100

export const LABEL_CLASSES = [
  { id: 'person', name: 'Person', color: '#4A90D9' },
  { id: 'radar', name: 'Radar', color: '#4CAF50' },
  { id: 'enemy', name: 'Enemy', color: '#E53935' },
  { id: 'item', name: 'Item', color: '#FFC107' },
] as const

export const KEYBOARD_SHORTCUTS = {
  RECT_TOOL: 'r',
  CIRCLE_TOOL: 'c',
  SELECT_TOOL: 'v',
  DELETE: 'Delete',
  SAVE: 'ctrl+s',
  UNDO: 'ctrl+z',
  REDO: 'ctrl+y',
} as const

export const API_TIMEOUT = 30000
export const WS_RECONNECT_INTERVAL = 3000
export const MAX_RECONNECT_ATTEMPTS = 5