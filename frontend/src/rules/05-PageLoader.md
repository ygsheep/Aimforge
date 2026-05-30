# PageLoader 组件

路由切换时的全屏加载动画，用于 `Suspense` 的 fallback。

---

## 是什么

PageLoader 是一个简单的加载动画组件，在路由懒加载时显示，告知用户页面正在切换。

它提供：
- 简洁的加载动画
- 与项目风格一致的视觉设计
- 可复用的路由切换体验

---

## 什么时候使用

在路由懒加载时配合 `Suspense` 使用：

```tsx
import { Suspense } from 'react'
import { PageLoader } from '@/components/PageLoader'

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/capture" element={<CapturePage />} />
      </Routes>
    </Suspense>
  )
}
```

---

## 怎么使用

### 在路由配置中使用

```tsx
// router.tsx
import { lazy, Suspense } from 'react'
import { PageLoader } from '@/components/PageLoader'

const CapturePage = lazy(() => import('./features/capture'))

const routes = [
  {
    path: '/capture',
    element: (
      <Suspense fallback={<PageLoader />}>
        <CapturePage />
      </Suspense>
    ),
  },
]
```

### 配合 createBrowserRouter

```tsx
import { createBrowserRouter } from 'react-router'
import { Suspense, lazy } from 'react'
import { PageLoader } from '@/components/PageLoader'

const CapturePage = lazy(() => import('./features/capture'))

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/capture',
        element: (
          <Suspense fallback={<PageLoader />}>
            <CapturePage />
          </Suspense>
        ),
      },
    ],
  },
])
```

---

## 视觉效果

```
┌─────────────────────────────────────────┐
│                                         │
│           ┌──────────────┐              │
│           │    ◌ ◌ ◌    │  旋转加载    │
│           └──────────────┘              │
│                                         │
│            加载中...                    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 典型场景

### 场景一：多个懒加载页面

```tsx
// router.tsx
import { lazy, Suspense } from 'react'
import { PageLoader } from '@/components/PageLoader'

const HomePage = lazy(() => import('./pages/Home'))
const CapturePage = lazy(() => import('./pages/Capture'))
const TrainPage = lazy(() => import('./pages/Train'))

const routes = [
  { path: '/', element: wrapSuspense(HomePage) },
  { path: '/capture', element: wrapSuspense(CapturePage) },
  { path: '/train', element: wrapSuspense(TrainPage) },
]

function wrapSuspense(element: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>
}
```

### 场景二：不同的加载效果

如果需要不同的加载效果，可以自定义：

```tsx
// 自定义 PageLoader
function MyPageLoader() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <span className="material-symbols-outlined text-4xl animate-pulse">
          hourglass_empty
        </span>
        <p className="mt-2 text-sm text-gray-500">页面加载中...</p>
      </div>
    </div>
  )
}

// 使用
<Suspense fallback={<MyPageLoader />}>
  <Page />
</Suspense>
```

---

## 注意事项

### 1. 不要过度使用

PageLoader 仅用于路由切换的加载。不要在页面内部数据加载时使用：

```tsx
// ✅ 正确：路由切换
<Suspense fallback={<PageLoader />}>
  <CapturePage />
</Suspense>

// ❌ 错误：页面内部数据加载
function CapturePage() {
  const { loading } = useAsync(fetchData)
  return loading ? <PageLoader /> : <Content />
}
```

### 2. 配合骨架屏

路由切换后，页面内部的数据加载应使用 Skeleton：

```tsx
function CapturePage() {
  const { loading } = useAsync(fetchWindows, { immediate: true })

  return loading ? (
    <div className="p-4">
      <SkeletonList count={5} />
    </div>
  ) : (
    <Content />
  )
}
```

### 3. 加载时间

如果页面加载时间过长，考虑：
- 增加 loading 提示文字
- 提供取消按钮
- 显示加载进度

---

## 相关文件

- [01-原则.md](./01-原则.md) - 核心原则
- [06-路由懒加载.md](./06-路由懒加载.md) - 路由懒加载详解
- [07-场景对照表.md](./07-场景对照表.md) - 场景对照