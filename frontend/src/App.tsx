// 旧版 App 组件 - 已弃用，请使用 AppLayout
// 此文件保留用于兼容性

import { MenuBar } from './components/MenuBar'
import { TitleBar } from './components/TitleBar'
import { StatusBar } from './components/StatusBar'
import { LabelPanel } from './components/LabelPanel'
import { Canvas } from './components/Canvas'
import { FrameList } from './components/FrameList'

function App() {
  // 三栏布局：左侧面板 + 中间画布 + 右侧面板
  return (
    <div className="h-screen w-screen flex flex-col bg-surface overflow-hidden">
      {/* 标题栏 */}
      <TitleBar />

      {/* 菜单栏 */}
      <MenuBar />

      {/* 主内容区 - 三栏布局 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 左侧栏 - 标注工具 + 帧列表 (280px) */}
        <aside className="w-[280px] flex-shrink-0 bg-surface-container border-r border-border flex flex-col overflow-hidden">
          <div className="shrink-0">
            <LabelPanel />
          </div>
          <div className="flex-1 min-h-0">
            <FrameList />
          </div>
        </aside>

        {/* 中间 - 画布区域 (自适应) */}
        <main className="flex-1 bg-surface-dim flex items-center justify-center overflow-hidden">
          <Canvas />
        </main>

        {/* 右侧栏 - 预留属性面板 (280px) */}
        <aside className="w-[280px] flex-shrink-0 bg-surface-container border-l border-border overflow-y-auto">
          <div className="p-4">
            <h3 className="font-headline text-headline-md text-on-surface mb-4">属性</h3>
            <p className="text-body-sm text-on-surface-muted">选择标注以查看属性</p>
          </div>
        </aside>
      </div>

      {/* 状态栏 */}
      <StatusBar />
    </div>
  )
}

export default App