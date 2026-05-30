// 统一的 API 客户端 - 解决 baseURL 重复定义和错误处理问题

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'
const WS_BASE = import.meta.env.VITE_WS_BASE || 'ws://localhost:8000'

/**
 * API 响应类型 (符合 plan/05-API设计.md)
 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
  details?: unknown
}

/**
 * 错误响应
 */
export interface ApiError {
  code: number
  message: string
  details?: unknown
}

/**
 * 请求选项
 */
export interface RequestOptions extends RequestInit {
  /** 请求超时 (ms) */
  timeout?: number
}

/**
 * 统一的 fetch 封装
 */
async function request<T = unknown>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const { timeout = 10000, ...fetchOptions } = options

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(`${API_BASE}${url}`, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    })

    const result = await response.json() as ApiResponse<T>

    // 检查业务错误码
    if (result.code !== 0) {
      throw new Error(result.message || `API Error: ${result.code}`)
    }

    return result.data as T
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('请求超时')
      }
      throw error
    }
    throw new Error('未知错误')
  } finally {
    clearTimeout(timeoutId)
  }
}

/**
 * GET 请求
 */
export const apiGet = <T = unknown>(url: string, options?: RequestOptions) =>
  request<T>(url, { ...options, method: 'GET' })

/**
 * POST 请求
 */
export const apiPost = <T = unknown>(url: string, body?: unknown, options?: RequestOptions) =>
  request<T>(url, { ...options, method: 'POST', body: JSON.stringify(body) })

/**
 * PUT 请求
 */
export const apiPut = <T = unknown>(url: string, body?: unknown, options?: RequestOptions) =>
  request<T>(url, { ...options, method: 'PUT', body: JSON.stringify(body) })

/**
 * DELETE 请求
 */
export const apiDelete = <T = unknown>(url: string, options?: RequestOptions) =>
  request<T>(url, { ...options, method: 'DELETE' })

/**
 * 获取 WebSocket 地址
 */
export const getWsUrl = (path: string) => `${WS_BASE}${path}`

/**
 * 获取 API 基础地址
 */
export const getApiBase = () => API_BASE

export default {
  get: apiGet,
  post: apiPost,
  put: apiPut,
  delete: apiDelete,
  getWsUrl,
  getApiBase,
}