# Skeleton 组件

骨架屏占位组件，在数据加载过程中显示与真实布局相似的占位结构。

---

## 是什么

Skeleton（骨架屏）是一种加载占位符，它模拟真实内容的布局结构，让用户在数据加载时：
- 知道内容即将加载
- 了解内容的布局结构
- 获得更快的感知速度（相对于空白屏幕）

---

## 什么时候使用

以下场景必须使用骨架屏：

- 页面首次加载
- 列表数据获取中
- 卡片内容加载中
- 用户触发刷新操作
- 任何需要等待异步数据的场景

```tsx
// ✅ 正确使用
{loading && <SkeletonCard />}

// ❌ 错误：使用文字提示代替骨架屏
{loading && <span>加载中...</span>}
```

---

## 怎么使用

### 基础组件

```tsx
import { Skeleton } from '@/components/Skeleton'

// 文本占位
<Skeleton variant="text" />

// 圆形占位（头像）
<Skeleton variant="circular" width={40} height={40} />

// 矩形占位（大区块）
<Skeleton variant="rectangular" width="100%" height={200} />

// 圆角矩形（按钮/卡片）
<Skeleton variant="rounded" width={120} height={32} />
```

### 组合组件

#### SkeletonText - 多行文本

```tsx
import { SkeletonText } from '@/components/Skeleton'

// 默认 3 行
<SkeletonText />

// 自定义行数
<SkeletonText lines={5} />

// 自定义间距
<SkeletonText lines={3} spacing="1rem" />
```

#### SkeletonCard - 卡片

```tsx
import { SkeletonCard } from '@/components/Skeleton'

// 全部显示
<SkeletonCard title description avatar action />

// 仅标题和描述
<SkeletonCard title description />

// 仅头像
<SkeletonCard avatar />
```

#### SkeletonImage - 图片

```tsx
import { SkeletonImage } from '@/components/Skeleton'

// 默认 16:9 比例
<SkeletonImage />

// 自定义比例
<SkeletonImage aspectRatio="4/3" />
<SkeletonImage aspectRatio="1/1" />
```

#### SkeletonList - 列表

```tsx
import { SkeletonList } from '@/components/Skeleton'

// 默认 5 项
<SkeletonList />

// 自定义数量和头像
<SkeletonList count={10} avatar />

// 无头像列表
<SkeletonList count={8} avatar={false} />
```

---

## 变体说明

| 变体 | 用途 | 默认尺寸 |
|------|------|----------|
| `text` | 文本占位 | 宽度100%，高度1em |
| `circular` | 头像/图标 | 40px 圆形 |
| `rectangular` | 大区块 | 100px 高度 |
| `rounded` | 按钮/卡片 | 8px 圆角 |

---

## 典型场景

### 场景一：详情页

```tsx
function UserProfile() {
  const { loading, data } = useAsync(fetchUser, { immediate: true })

  return (
    <div className="profile">
      {loading ? (
        <div className="skeleton-container">
          <SkeletonCard avatar title description action />
        </div>
      ) : (
        <UserInfo user={data} />
      )}
    </div>
  )
}
```

### 场景二：列表页

```tsx
function UserList() {
  const { loading, data } = useAsync(fetchUsers, { immediate: true })

  return (
    <div className="list">
      {loading ? (
        <SkeletonList count={10} avatar />
      ) : (
        data?.map(user => <UserItem key={user.id} user={user} />)
      )}
    </div>
  )
}
```

### 场景三：图片卡片

```tsx
function ProductCard() {
  const { loading, data } = useAsync(fetchProduct, { immediate: true })

  return (
    <div className="card">
      {loading ? (
        <>
          <SkeletonImage aspectRatio="1/1" />
          <SkeletonText lines={2} />
        </>
      ) : (
        <ProductContent product={data} />
      )}
    </div>
  )
}
```

### 场景四：混合布局

```tsx
function Dashboard() {
  const { loading } = useAsync(fetchDashboard, { immediate: true })

  return (
    <div className="dashboard">
      {loading ? (
        <div className="dashboard-skeleton">
          {/* 顶部统计卡片 */}
          <div className="stats-row">
            <Skeleton variant="rounded" width={150} height={80} />
            <Skeleton variant="rounded" width={150} height={80} />
            <Skeleton variant="rounded" width={150} height={80} />
          </div>
          {/* 中间图表 */}
          <SkeletonImage aspectRatio="2/1" className="mt-4" />
          {/* 底部列表 */}
          <SkeletonList count={5} className="mt-4" />
        </div>
      ) : (
        <DashboardContent />
      )}
    </div>
  )
}
```

---

## 注意事项

### 1. 骨架屏布局应与真实内容相似

```tsx
// ✅ 正确：模拟真实布局
<SkeletonCard title description />

// ❌ 错误：骨架屏与内容布局差异大
{loading && <Skeleton variant="text" />}
{!loading && <ComplexLayout />}
```

### 2. 避免闪烁

使用 `useAsync` 的 loading 状态，确保骨架屏和内容不同时显示：

```tsx
// ✅ 正确：互斥显示
{loading ? <SkeletonCard /> : <RealCard />}

// ❌ 错误：同时显示
<div className="relative">
  <Skeleton />
  <RealContent className="absolute" />
</div>
```

### 3. 动画控制

骨架屏默认开启动画，可根据场景禁用：

```tsx
// 静态骨架屏（减少动画干扰）
<Skeleton animated={false} />

// 动画骨架屏（默认）
<Skeleton />
```

---

## 相关文件

- [01-原则.md](./01-原则.md) - 核心原则
- [02-useAsync.md](./02-useAsync.md) - 异步状态管理
- [07-场景对照表.md](./07-场景对照表.md) - 场景对照