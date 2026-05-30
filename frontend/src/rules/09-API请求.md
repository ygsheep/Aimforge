# API 请求规则

本文件定义了前端 API 请求的使用规范，替代旧的 `useAsync` 方案。

---

## 核心原则

**使用 TanStack Query 作为首选方案**

- 自动缓存 + 防止重复请求
- 内置 loading / error 状态
- 自动重试机制

---

## 一、基础用法

### 1.1 GET 请求 - 使用 `useQuery`

```tsx
import { useQuery } from '@tanstack/react-query'
import { captureApi } from '@/services/capture'

function WindowSelector() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['windows'],
    queryFn: () => captureApi.listWindows(),
    staleTime: 30000,        // 30 秒内不重复请求
    refetchOnWindowFocus: false,  // 切回页面不重新请求
  })

  if (isLoading) return <Skeleton variant="rounded" width={120} height={22} />
  if (error) return <button onClick={() => refetch()}>重试</button>

  return (
    <select>
      {data?.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
    </select>
  )
}
```

### 1.2 POST 请求 - 使用 `useMutation`

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { captureApi } from '@/services/capture'

function CaptureButton() {
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: ({ windowId, fps }: { windowId: string; fps: number }) =>
      captureApi.start(windowId, fps),
    onSuccess: () => {
      // 成功后刷新捕获状态
      queryClient.invalidateQueries({ queryKey: ['captureStatus'] })
    },
  })

  return (
    <button 
      onClick={() => mutation.mutate({ windowId: 'xxx', fps: 30 })}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? '正在开启...' : '开始采集'}
    </button>
  )
}
```

---

## 二、缓存策略

### 2.1 缓存时间配置

| 场景 | staleTime | 说明 |
|------|-----------|------|
| 窗口列表 | 30000ms (30s) | 用户不会频繁切换窗口 |
| 模型列表 | 60000ms (1min) | 模型加载后很少变化 |
| 标注数据 | 0 (即时) | 需要实时性 |
| 用户数据 | 300000ms (5min) | 相对稳定 |

```tsx
// 示例：不同缓存策略
const windowQuery = useQuery({
  queryKey: ['windows'],
  queryFn: () => captureApi.listWindows(),
  staleTime: 30000,
})

const modelQuery = useQuery({
  queryKey: ['models'],
  queryFn: () => modelApi.list(),
  staleTime: 60000,
})

const labelQuery = useQuery({
  queryKey: ['labels', frameId],
  queryFn: () => labelApi.get(frameId),
  staleTime: 0,  // 每次都需要最新数据
})
```

### 2.2 手动失效缓存

```tsx
const queryClient = useQueryClient()

// 方式一：失效特定 key 的所有缓存
queryClient.invalidateQueries({ queryKey: ['models'] })

// 方式二：失效并重新获取
queryClient.invalidateQueries({ queryKey: ['captureStatus'] })

// 方式三：手动设置数据
queryClient.setQueryData(['windows'], (old) => [...old, newWindow])
```

---

## 三、统一 API Client

### 3.1 禁止直接使用 fetch

```tsx
// ❌ 错误：重复定义 baseURL，无统一错误处理
const res = await fetch(`${API_BASE}/api/capture/windows`)
return res.json()

// ✅ 正确：使用统一的 api client
import { apiGet } from '@/api/client'
return apiGet<WindowInfo[]>('/api/capture/windows')
```

### 3.2 API Client 提供的功能

| 功能 | 说明 |
|------|------|
| 统一 baseURL | 从环境变量 `VITE_API_BASE` 读取 |
| 统一错误处理 | 检查 response.code，非 0 抛出错误 |
| 请求超时 | 默认 10s 超时 |
| 类型安全 | 泛型指定返回类型 |

### 3.3 使用 Service 层

```tsx
// ✅ 正确：通过 service 调用
import { captureApi } from '@/services/capture'
const windows = await captureApi.listWindows()

// ✅ 或直接使用 api client
import { apiGet } from '@/api/client'
const windows = await apiGet<WindowInfo[]>('/api/capture/windows')
```

---

## 四、Service 层规范

### 4.1 必须定义返回类型

```tsx
// ✅ 正确：有完整类型定义
export interface WindowInfo {
  id: string
  name: string
  class_name: string
  process_id: number
  rect: { x: number; y: number; width: number; height: number }
}

export const captureApi = {
  async listWindows(): Promise<WindowInfo[]> {
    return apiGet<WindowInfo[]>('/api/capture/windows')
  },
}

// ❌ 错误：使用 any
export const captureApi = {
  async listWindows() {
    const res = await fetch(...)
    return res.json()  // any 类型
  },
}
```

### 4.2 特殊返回值处理

对于需要返回 `Blob` 等特殊类型的接口（如导出功能），可直接使用 fetch：

```tsx
// export.ts - 需要返回 Blob
export const exportApi = {
  async exportYolo(projectId: string): Promise<Blob> {
    const response = await fetch(`${getApiBase()}/api/export`, {
      method: 'POST',
      body: JSON.stringify({ format: 'yolo', project_id: projectId }),
    })
    return response.blob()
  },
}
```

---

## 五、WebSocket 使用

> **重要**: 根据 API 文档 v1.2，WebSocket 使用单一连接 `/ws`，通过订阅频道区分消息类型

### 5.1 连接与订阅机制

```
WebSocket 地址: ws://localhost:8000/ws

消息流程:
1. 建立连接 → 2. 订阅频道 → 3. 接收消息
```

### 5.2 频道说明

| 频道 | 用途 | 消息类型 |
|------|------|----------|
| `capture` | 实时帧流 | `frame` |
| `inference` | 推理结果 | `detection` |
| `logs` | 日志输出 | `log` |
| `train` | 训练进度 | `train_progress` |

### 5.3 统一使用 `useWS` Hook

```tsx
import { useWS, WS_ENDPOINTS } from '@/hooks/useWS'
import type { WSFrameData, WSDetectionData } from '@/hooks/useWS'

function CaptureViewer() {
  // 连接 WebSocket 并订阅 capture 频道
  const { isConnected, onFrame, subscribe, unsubscribe } = useWS({
    subscribeChannels: ['capture'],  // 自动订阅
    onFrame: (frame: WSFrameData) => {
      // 收到实时帧
      console.log('帧ID:', frame.frame_id)
      console.log('时间戳:', frame.timestamp)
      // frame.image 是 base64 编码的图片
    },
  })

  return (
    <div>
      <span>连接状态: {isConnected ? '已连接' : '未连接'}</span>
    </div>
  )
}
```

### 5.4 手动订阅/取消订阅

```tsx
function ControlPanel() {
  const { subscribe, unsubscribe, onDetection, isConnected } = useWS({
    // 不自动订阅
    subscribeChannels: [],
    onDetection: (det) => {
      console.log('检测结果:', det.detections)
    },
  })

  const handleStart = () => {
    // 订阅推理结果
    subscribe(['inference'])
  }

  const handleStop = () => {
    // 取消订阅
    unsubscribe(['inference'])
  }

  return (
    <div>
      <button onClick={handleStart}>开始监听推理</button>
      <button onClick={handleStop}>停止监听</button>
    </div>
  )
}
```

### 5.5 HTTP + WS 组合示例

```tsx
import { useQuery, useMutation } from '@tanstack/react-query'
import { useWS } from '@/hooks/useWS'
import { captureApi } from '@/services/capture'

function CapturePage() {
  // HTTP: 开启捕获
  const startMutation = useMutation({
    mutationFn: ({ windowId, fps }: { windowId: string; fps: number }) =>
      captureApi.startCapture({ window_id: windowId, fps }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['captureStatus'] })
    },
  })

  // WS: 捕获开始后接收实时帧
  const { isConnected, onFrame } = useWS({
    subscribeChannels: startMutation.isSuccess ? ['capture'] : [],
    onFrame: (frame) => {
      // 更新帧显示
      setCurrentFrame(frame)
    },
  })

  return (
    <div>
      <CaptureControls />
      <FrameViewer frame={currentFrame} />
      <StatusIndicator connected={isConnected} />
    </div>
  )
}
```

### 5.6 消息类型定义

```tsx
// 帧数据
interface WSFrameData {
  frame_id: string
  image: string  // base64
  timestamp: number
}

// 检测结果
interface WSDetectionData {
  frame_id: string
  detections: Array<{
    id: string
    class_id: number
    class_name: string
    confidence: number
    bbox: { x: number; y: number; width: number; height: number }
  }>
  inference_time: number
}

// 服务端推送
interface WSPush {
  type: 'frame' | 'detection' | 'log' | 'error' | 'train_progress'
  payload: unknown
  timestamp: number
}
```

### 5.7 错误处理

```tsx
function CaptureWithError() {
  const { isConnected, onFrame, onError } = useWS({
    subscribeChannels: ['capture'],
    onFrame: (frame) => { /* ... */ },
    onError: (error) => {
      console.error('WebSocket 错误:', error)
    },
  })

  // 断线重连由 useWS 自动处理
  return <div>状态: {isConnected ? '🟢' : '🔴'}</div>
}
```

---

## 六、错误处理

### 6.1 组件内错误展示

```tsx
const { data, isLoading, error } = useQuery({
  queryKey: ['windows'],
  queryFn: () => captureApi.listWindows(),
})

if (isLoading) return <Skeleton />
if (error) return (
  <div className="text-red-500">
    加载失败: {error.message}
    <button onClick={() => refetch()}>重试</button>
  </div>
)
```

### 6.2 全局错误处理

在 `api/client.ts` 中统一处理：

```tsx
// 检查业务错误码
if (result.code !== 0) {
  throw new Error(result.message || `API Error: ${result.code}`)
}
```

---

## 七、查询 Key 命名规范

### 7.1 使用 queryKeys 常量

```tsx
import { queryKeys } from '@/api/queryClient'

// ✅ 正确：使用预定义常量
const { data } = useQuery({
  queryKey: queryKeys.windows,
  queryFn: () => captureApi.listWindows(),
})

const { data } = useQuery({
  queryKey: queryKeys.models,
  queryFn: () => modelApi.list(),
})

// ✅ 动态 key
const { data } = useQuery({
  queryKey: queryKeys.model(modelId),
  queryFn: () => modelApi.get(modelId),
})
```

### 7.2 自定义 key 规则

```
[资源名] - 单个资源列表
[资源名, id] - 特定资源
[资源名, { filter }] - 带筛选条件
```

---

## 八、迁移指南

### 从 useAsync 迁移

```tsx
// ❌ 旧代码 (useAsync)
const { data, loading, error, execute } = useAsync(async () => {
  const res = await captureApi.listWindows()
  return res.data || []
}, { immediate: true })

// ✅ 新代码 (useQuery)
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ['windows'],
  queryFn: () => captureApi.listWindows(),
  staleTime: 30000,
})
```

### 关键差异

| 旧 useAsync | 新 useQuery |
|-------------|-------------|
| `loading` | `isLoading` |
| `execute()` | `refetch()` |
| 每次渲染可能重复请求 | 自动缓存，不重复请求 |
| 手动处理错误 | 内置错误状态 + 重试 |

---

## 快速参考

```tsx
// 1. GET 请求
const { data, isLoading, error } = useQuery({
  queryKey: ['key'],
  queryFn: () => api.func(),
})

// 2. POST 请求
const mutation = useMutation({
  mutationFn: (params) => api.func(params),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['key'] }),
})

// 3. 手动触发
mutation.mutate(params)

// 4. WebSocket
const { sendJson, isConnected, lastJson } = useWS({
  path: '/ws/endpoint',
})
```