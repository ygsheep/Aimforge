// 左侧导航栏组件 - 全局常住侧边栏

import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'

interface NavItem {
  id: string
  label: string
  icon: string
  path: string
}

const navItems: NavItem[] = [
  { id: 'canvas', label: '画布', icon: 'brush', path: '/' },
  { id: 'models', label: '模型', icon: 'neurology', path: '/models' },
  { id: 'dataset', label: '数据集', icon: 'folder_open', path: '/frames' },
  { id: 'capture', label: '数据采集', icon: 'photo_library', path: '/capture' },
  { id: 'training', label: '训练', icon: 'model_training', path: '/train' },
  { id: 'test', label: '测试', icon: 'rule', path: '/test' },
]

export function LeftSidebar() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex-shrink-0 flex flex-col border-r border-[#3D3B39] bg-[#1c1c1a] sidebar-transition ${
        collapsed ? 'collapsed' : 'expanded'
      }`}
      onClick={() => collapsed && setCollapsed(false)}
    >
      {/* 头部区域 */}
      <div className="sidebar-header p-3 flex items-center justify-between">
        <div className="flex items-center gap-2 sidebar-label">
          <div className="w-7 h-7 bg-[#d97757] rounded flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            A
          </div>
          <div className="sidebar-header-text">
            <h1 className="text-sm font-bold tracking-tight text-[#d97757] whitespace-nowrap">
              AimForge
            </h1>
            <p className="text-[8px] text-[#A39E9A] uppercase tracking-[0.2em] whitespace-nowrap">
              专业标注工具
            </p>
          </div>
        </div>
        {/* 折叠按钮 */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            setCollapsed(!collapsed)
          }}
          className="w-6 h-6 flex items-center justify-center text-[#A39E9A] hover:text-[#E8E6E3] transition-colors rounded hover:bg-[#393937] flex-shrink-0"
          title={collapsed ? '展开' : '折叠'}
        >
          <span className="material-symbols-outlined text-[14px] transition-transform duration-300">
            {collapsed ? 'chevron_right' : 'chevron_left'}
          </span>
        </button>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 space-y-0.5 px-2 py-1 overflow-hidden">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path))

          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded transition-all duration-200 nav-item ${
                isActive
                  ? 'bg-[#d97757] text-white'
                  : 'text-[#A39E9A] hover:bg-[#393937] hover:text-[#E8E6E3]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px] flex-shrink-0">{item.icon}</span>
              <span className="text-xs nav-text whitespace-nowrap">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* 底部按钮 */}
      <div className="border-t border-[#3D3B39] space-y-0.5 p-2">
        <button className="w-full flex items-center gap-2 px-3 py-2 text-[#A39E9A] hover:text-[#E8E6E3] transition-colors rounded hover:bg-[#393937]">
          <span className="material-symbols-outlined text-[16px] flex-shrink-0">settings</span>
          <span className="text-xs nav-text whitespace-nowrap">设置</span>
        </button>
        <button className="w-full flex items-center gap-2 px-3 py-2 text-[#A39E9A] hover:text-[#E8E6E3] transition-colors rounded hover:bg-[#393937]">
          <span className="material-symbols-outlined text-[16px] flex-shrink-0">info</span>
          <span className="text-xs nav-text whitespace-nowrap">关于</span>
        </button>
      </div>

      {/* CSS for smooth fade animation */}
      <style>{`
        .sidebar-transition {
          width: 200px;
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .sidebar-transition.collapsed {
          width: 64px;
        }

        /* 导航文本淡入淡出 */
        .nav-text {
          transition: opacity 0.2s ease-in-out, width 0.2s ease-in-out;
          opacity: 1;
          width: auto;
        }
        .collapsed .nav-text {
          opacity: 0;
          width: 0;
          overflow: hidden;
        }

        /* 头部文本淡入淡出 */
        .sidebar-header-text {
          transition: opacity 0.2s ease-in-out, width 0.2s ease-in-out;
          opacity: 1;
          width: auto;
          overflow: hidden;
        }
        .collapsed .sidebar-header-text {
          opacity: 0;
          width: 0;
        }

        /* 导航项居中 */
        .collapsed .nav-item {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }
        .collapsed .nav-item span:first-child {
          margin-right: 0;
        }
      `}</style>
    </aside>
  )
}

export default LeftSidebar