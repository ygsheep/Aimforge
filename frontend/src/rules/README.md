# 组件使用规则

本目录定义了前端组件的使用规范，遵循三个核心原则指导开发实践。

---

## 导航

### 基础原则

| 文件 | 说明 |
|------|------|
| [01-原则.md](./01-原则.md) | 核心设计原则：用户感知、渐进增强、一致性 |

### 组件规范

| 文件 | 组件 | 说明 |
|------|------|------|
| [02-useAsync.md](./02-useAsync.md) | `useAsync` | 异步数据状态管理 |
| [03-Skeleton.md](./03-Skeleton.md) | `Skeleton` | 骨架屏占位组件 |
| [04-LazyImage.md](./04-LazyImage.md) | `LazyImage` | 图片渐进加载 |
| [05-PageLoader.md](./05-PageLoader.md) | `PageLoader` | 路由切换加载动画 |
| [06-路由懒加载.md](./06-路由懒加载.md) | `React.lazy` | 页面按需加载 |

### 请求规范

| 文件 | 说明 |
|------|------|
| [09-API请求.md](./09-API请求.md) | TanStack Query 请求规则 |

### 实践指南

| 文件 | 说明 |
|------|------|
| [07-场景对照表.md](./07-场景对照表.md) | 场景与组件对应关系 |
| [08-注意事项.md](./08-注意事项.md) | 使用注意要点 |

---

## 快速开始

```tsx
// 1. 异步数据加载
import { useAsync } from '@/hooks/useAsync'
import { Skeleton } from '@/components/Skeleton'

function UserList() {
  const { data, loading, error, execute } = useAsync(async () => {
    const res = await fetch('/api/users')
    return res.json()
  }, { immediate: true })

  if (loading) return <Skeleton variant="list" count={5} />
  if (error) return <button onClick={execute}>重试</button>

  return <List items={data} />
}

// 2. 图片加载
import { LazyImage } from '@/components/LazyImage'

<LazyImage src="large.jpg" placeholder="thumb.jpg" blurUp />

// 3. 路由懒加载
import { lazy, Suspense } from 'react'
import { PageLoader } from '@/components/PageLoader'

const Page = lazy(() => import('./Page'))
<Suspense fallback={<PageLoader />}>
  <Page />
</Suspense>
```

---

## 核心原则回顾

1. **用户感知优先** - 任何等待都必须有反馈
2. **渐进增强** - 先可用，再优化，后美化
3. **一致性** - 相同场景使用相同组件