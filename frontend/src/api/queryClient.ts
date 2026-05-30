// TanStack Query 配置 - 解决重复请求问题

import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 默认 30 秒内不重复请求
      staleTime: 30000,
      // 切回页面不自动重新请求 (避免闪烁)
      refetchOnWindowFocus: false,
      // 请求失败默认重试 3 次
      retry: 3,
      // 重试延迟 (指数退避)
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      //  mutations 默认不重试
      retry: 0,
    },
  },
})

/**
 * 查询缓存 key 前缀 (符合 API 文档 v1.2)
 */
export const queryKeys = {
  // 捕获相关
  windows: ['windows'] as const,
  captures: ['captures'] as const,
  captureStatus: ['captureStatus'] as const,
  frames: ['frames'] as const,

  // 标注相关
  annotations: ['annotations'] as const,
  annotation: (frameId: string) => ['annotation', frameId] as const,

  // 模型相关
  models: ['models'] as const,
  model: (name: string) => ['model', name] as const,

  // 推理相关
  inferenceStats: ['inferenceStats'] as const,

  // 训练相关
  trainingJobs: ['trainingJobs'] as const,
  trainingJob: (jobId: string) => ['trainingJob', jobId] as const,

  // LLM 相关
  llmBackend: ['llmBackend'] as const,
} as const

export default queryClient