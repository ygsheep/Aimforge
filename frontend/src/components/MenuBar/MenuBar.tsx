import { File, Edit, View, Monitor, Cpu, HelpCircle, Settings } from 'lucide-react'

export function MenuBar() {
  const menus = [
    {
      label: '文件',
      icon: File,
      items: [
        { label: '新建项目', shortcut: 'Ctrl+N' },
        { label: '打开项目', shortcut: 'Ctrl+O' },
        { label: '保存', shortcut: 'Ctrl+S' },
        { label: '导出标注', shortcut: 'Ctrl+E' },
        { type: 'separator' },
        { label: '退出', shortcut: 'Alt+F4' },
      ],
    },
    {
      label: '编辑',
      icon: Edit,
      items: [
        { label: '撤销', shortcut: 'Ctrl+Z' },
        { label: '重做', shortcut: 'Ctrl+Y' },
        { type: 'separator' },
        { label: '全选', shortcut: 'Ctrl+A' },
        { label: '删除选中', shortcut: 'Del' },
      ],
    },
    {
      label: '视图',
      icon: View,
      items: [
        { label: '放大', shortcut: 'Ctrl+=' },
        { label: '缩小', shortcut: 'Ctrl+-' },
        { label: '重置缩放', shortcut: 'Ctrl+0' },
        { type: 'separator' },
        { label: '全屏', shortcut: 'F11' },
      ],
    },
    {
      label: '捕获',
      icon: Monitor,
      items: [
        { label: '开始捕获', shortcut: 'F5' },
        { label: '停止捕获', shortcut: 'F6' },
        { type: 'separator' },
        { label: '选择窗口', shortcut: 'F7' },
        { label: '帧率设置', shortcut: '' },
      ],
    },
    {
      label: '模型',
      icon: Cpu,
      items: [
        { label: '加载模型', shortcut: 'F8' },
        { label: '卸载模型', shortcut: '' },
        { type: 'separator' },
        { label: '运行推理', shortcut: 'F9' },
        { label: '批量推理', shortcut: '' },
      ],
    },
    {
      label: '设置',
      icon: Settings,
      items: [
        { label: '首选项', shortcut: 'Ctrl+,' },
      ],
    },
    {
      label: '帮助',
      icon: HelpCircle,
      items: [
        { label: '文档', shortcut: 'F1' },
        { label: '关于', shortcut: '' },
      ],
    },
  ]

  return (
    <nav className="h-8 bg-surface-container flex items-center px-2 border-b border-border text-body-sm">
      {menus.map((menu, idx) => (
        <div key={idx} className="relative group">
          <button className="px-3 py-1 text-on-surface hover:bg-surface-tertiary rounded-sm transition-colors">
            {menu.label}
          </button>
          {/* 下拉菜单 (悬停显示) */}
          <div className="absolute top-full left-0 mt-1 min-w-[180px] bg-surface-container border border-border rounded-sm shadow-elevated opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            {menu.items.map((item, itemIdx) =>
              item.type === 'separator' ? (
                <div key={itemIdx} className="h-px bg-border my-1" />
              ) : (
                <button
                  key={itemIdx}
                  className="w-full flex items-center justify-between px-3 py-2 text-on-surface hover:bg-surface-tertiary text-body-sm"
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <span className="text-body-xs text-on-surface-muted font-mono ml-4">
                      {item.shortcut}
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      ))}
    </nav>
  )
}

export default MenuBar