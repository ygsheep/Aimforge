// 页面加载组件 - 路由懒加载时显示

export function PageLoader() {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="flex flex-col items-center gap-3">
        {/* 加载动画 */}
        <div className="relative w-10 h-10">
          <div className="absolute inset-0 border-2 border-[#d97757]/30 rounded-full"></div>
          <div className="absolute inset-0 border-2 border-transparent border-t-[#d97757] rounded-full animate-spin"></div>
        </div>
        <span className="text-xs text-[#A39E9A]">加载中...</span>
      </div>
    </div>
  )
}

export default PageLoader