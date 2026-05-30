// 路由配置 - 使用懒加载优化首屏加载速度

import { createBrowserRouter, type RouteObject } from 'react-router'
import { Suspense, lazy } from 'react'
import { AppLayout } from '../components/layout'
import { PageLoader } from '../components/PageLoader'

// 懒加载页面组件
const AnnotationCanvas = lazy(() => import('../pages/AnnotationCanvas'))
const ModelPanel = lazy(() => import('../features/model'))
const TrainPage = lazy(() => import('../features/train'))
const TestPage = lazy(() => import('../features/test'))
const CapturePage = lazy(() => import('../features/capture'))

// 数据集页面
function DatasetPage() {
  return (
    <div className="flex items-center justify-center h-full text-[#A39E9A]">
      <div className="text-center">
        <span className="material-symbols-outlined text-[64px]">folder_open</span>
        <p className="mt-2">数据集页面开发中...</p>
      </div>
    </div>
  )
}

// 带懒加载的路由配置
const routes: RouteObject[] = [
  {
    path: '/',
    element: (
      <Suspense fallback={<PageLoader />}>
        <AnnotationCanvas />
      </Suspense>
    ),
  },
  {
    path: '/models',
    element: (
      <Suspense fallback={<PageLoader />}>
        <ModelPanel />
      </Suspense>
    ),
  },
  {
    path: '/frames',
    element: <DatasetPage />,
  },
  {
    path: '/capture',
    element: (
      <Suspense fallback={<PageLoader />}>
        <CapturePage />
      </Suspense>
    ),
  },
  {
    path: '/train',
    element: (
      <Suspense fallback={<PageLoader />}>
        <TrainPage />
      </Suspense>
    ),
  },
  {
    path: '/test',
    element: (
      <Suspense fallback={<PageLoader />}>
        <TestPage />
      </Suspense>
    ),
  },
]

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: routes,
  },
])

export default router