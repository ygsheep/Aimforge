// 标签类型定义

export interface Label {
  id: string
  name: string
  color: string
  shortcut?: string // 快捷键
  description?: string
  createdAt: number
  updatedAt: number
}

export interface LabelGroup {
  id: string
  name: string
  labels: Label[]
}

// 默认标签
export const DEFAULT_LABELS: Omit<Label, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: '敌人', color: '#E53935', shortcut: 'E', description: '敌方目标' },
  { name: '友方', color: '#4A90D9', shortcut: 'F', description: '友方单位' },
  { name: '雷达图标', color: '#4CAF50', shortcut: 'R', description: '游戏雷达' },
  { name: '武器', color: '#FFC107', shortcut: 'W', description: '武器装备' },
]