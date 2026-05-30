// 异步数据处理 Hook - 统一管理 loading/error/data 状态

import { useState, useEffect, useCallback } from 'react'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

export interface UseAsyncOptions {
  /** 立即执行 */
  immediate?: boolean
  /** 防抖延迟 (ms) */
  debounce?: number
  /** 重试次数 */
  retry?: number
  /** 重试延迟 (ms) */
  retryDelay?: number
}

export interface UseAsyncReturn<T> extends AsyncState<T> {
  /** 触发执行 */
  execute: () => Promise<void>
  /** 重置状态 */
  reset: () => void
  /** 手动设置数据 */
  setData: (data: T) => void
  /** 手动设置加载状态 */
  setLoading: (loading: boolean) => void
  /** 手动设置错误 */
  setError: (error: Error | null) => void
}

/**
 * 异步数据处理 Hook
 * @param promiseFn 异步函数
 * @param options 配置选项
 * @returns { data, loading, error, execute, reset, setData, setLoading, setError }
 *
 * @example
 * const { data, loading, error, execute } = useAsync(async () => {
 *   const res = await fetch('/api/users')
 *   return res.json()
 * }, { immediate: true })
 */
export function useAsync<T = unknown>(
  promiseFn: () => Promise<T>,
  options: UseAsyncOptions = {}
): UseAsyncReturn<T> {
  const { immediate = false, retry = 0, retryDelay = 1000 } = options

  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState<Error | null>(null)

  const execute = useCallback(async () => {
    setLoading(true)
    setError(null)

    let retryCount = 0
    const attempt = async () => {
      try {
        const result = await promiseFn()
        setData(result)
        setLoading(false)
      } catch (err) {
        if (retryCount < retry) {
          retryCount++
          setTimeout(attempt, retryDelay * retryCount)
        } else {
          setError(err as Error)
          setLoading(false)
        }
      }
    }

    await attempt()
  }, [promiseFn, retry, retryDelay])

  const reset = useCallback(() => {
    setData(null)
    setLoading(false)
    setError(null)
  }, [])

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [immediate, execute])

  return {
    data,
    loading,
    error,
    execute,
    reset,
    setData,
    setLoading,
    setError,
  }
}

export default useAsync