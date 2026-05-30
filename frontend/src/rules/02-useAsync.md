# useAsync Hook

统一管理异步数据状态的 Hook，处理 `loading` / `error` / `data` 三种状态的切换。

---

## 是什么

`useAsync` 是一个 React Hook，用于封装异步操作的状态管理。它提供了：
- 自动追踪 loading 状态
- 错误捕获和处理
- 可选的重试机制
- 手动触发执行的能力

---

## 什么时候使用

当组件需要从后端获取数据时使用，包括：

- 页面初始化加载数据
- 用户触发接口请求（点击按钮、提交表单）
- 定时轮询数据
- 条件触发的数据加载

```tsx
// ✅ 正确使用场景
function UserProfile() {
  const { data, loading } = useAsync(fetchUser, { immediate: true })
  // ...
}

function SearchButton() {
  const { data, loading, execute } = useAsync(searchApi)
  // 手动触发
}
```

---

## 怎么使用

### 基础用法

```tsx
import { useAsync } from '@/hooks/useAsync'

function UserList() {
  const { data, loading, error, execute } = useAsync(async () => {
    const res = await fetch('/api/users')
    return res.json()
  })

  return (
    <div>
      {loading && <span>加载中...</span>}
      {error && <button onClick={execute}>重试</button>}
      {data && <List items={data} />}
    </div>
  )
}
```

### 配置选项

```tsx
const { data, loading, error } = useAsync(async () => {
  // 异步操作
}, {
  immediate: true,    // 立即执行（默认 false）
  retry: 3,           // 失败重试次数（默认 0）
  retryDelay: 1000,   // 重试间隔 ms（默认 1000）
})
```

### 返回值

| 属性 | 类型 | 说明 |
|------|------|------|
| `data` | `T \| null` | 异步返回的数据 |
| `loading` | `boolean` | 是否正在加载 |
| `error` | `Error \| null` | 错误信息 |
| `execute` | `() => Promise<void>` | 手动触发请求 |
| `reset` | `() => void` | 重置所有状态 |
| `setData` | `(data: T) => void` | 手动设置数据 |
| `setLoading` | `(loading: boolean) => void` | 手动设置加载状态 |
| `setError` | `(error: Error \| null) => void` | 手动设置错误 |

---

## 典型场景

### 场景一：页面初始化加载

```tsx
function Dashboard() {
  const { data, loading, error, execute } = useAsync(async () => {
    const [users, stats, recent] = await Promise.all([
      fetchUsers(),
      fetchStats(),
      fetchRecent()
    ])
    return { users, stats, recent }
  }, { immediate: true })

  if (loading) return <SkeletonDashboard />
  if (error) return <ErrorCard message={error.message} onRetry={execute} />

  return <DashboardContent data={data} />
}
```

### 场景二：用户触发请求

```tsx
function SearchBox() {
  const [query, setQuery] = useState('')
  const { data, loading, execute } = useAsync(searchApi)

  const handleSearch = () => {
    execute(query)
  }

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <button onClick={handleSearch} disabled={loading}>
        {loading ? '搜索中...' : '搜索'}
      </button>
      {data && <Results items={data} />}
    </div>
  )
}
```

### 场景三：带重试机制

```tsx
function DataPanel() {
  const { data, loading, error, execute } = useAsync(async () => {
    const res = await fetchData()
    if (!res.ok) throw new Error('数据加载失败')
    return res.json()
  }, { 
    immediate: true,
    retry: 3,              // 自动重试 3 次
    retryDelay: 2000       // 每次重试间隔 2 秒
  })

  // UI 渲染...
}
```

### 场景四：表单提交

```tsx
function LoginForm() {
  const { loading, error, execute } = useAsync(loginApi)

  const handleSubmit = async (e) => {
    e.preventDefault()
    await execute(formData)
    // 跳转或提示成功
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" />
      <input name="password" type="password" />
      {error && <span className="error">{error.message}</span>}
      <button type="submit" disabled={loading}>
        {loading ? '登录中...' : '登录'}
      </button>
    </form>
  )
}
```

---

## 注意事项

### 1. 依赖变化时重新执行

`useAsync` 会在 `promiseFn` 引用变化时重新创建。如果依赖外部变量，使用 ref 或在函数内部获取：

```tsx
// ✅ 正确：在 promiseFn 内部获取最新值
const { execute } = useAsync(async () => {
  const currentId = idRef.current  // 使用 ref 获取最新值
  return fetch(`/api/users/${currentId}`)
})

// ❌ 错误：依赖外部变量
const { execute } = useAsync(async () => {
  return fetch(`/api/users/${id}`)  // id 是闭包中的旧值
})
```

### 2. 组件卸载时取消请求

如果需要在组件卸载时取消请求，使用 `AbortController`：

```tsx
useAsync(async () => {
  const controller = new AbortController()
  
  const res = await fetch('/api/data', {
    signal: controller.signal
  })
  
  return () => controller.abort()  // 清理函数
})
```

### 3. 不要在渲染周期中调用 execute

```tsx
// ❌ 错误：渲染时触发
useEffect(() => {
  execute()  // 已经在 immediate 中处理
}, [])

// ✅ 正确：使用 immediate 选项
const { execute } = useAsync(fn, { immediate: true })
```

---

## 相关文件

- [01-原则.md](./01-原则.md) - 核心原则
- [03-Skeleton.md](./03-Skeleton.md) - 骨架屏组件
- [07-场景对照表.md](./07-场景对照表.md) - 场景对照