/**
 * AimForge Logger - 轻量级日志模块
 *
 * 使用方式:
 * import { logger, captureLogger, apiLogger, LogViewer } from '@/utils/logger'
 *
 * logger.info('信息日志')
 * logger.warn('警告日志')
 * logger.error('错误日志')
 * logger.debug('调试日志')
 *
 * // 场景化日志
 * captureLogger.start('window_123', 30)
 * apiLogger.request('GET', '/api/users')
 *
 * // 日志查看器
 * LogViewer.subscribe((entry) => console.log(entry))
 * const logs = LogViewer.getLogs()
 * LogViewer.clear()
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  level: string
  time: string
  timestamp: number // 时间戳毫秒
  name: string
  msg: string
  context?: Record<string, unknown>
  category?: string // 日志分类: capture, inference, api, train, ui
}

// 存储的日志条目（限制最大数量）
const MAX_LOGS = 500
const storedLogs: LogEntry[] = []

// 日志订阅者
type LogSubscriber = (entry: LogEntry) => void
const subscribers: Set<LogSubscriber> = new Set()

// 日志级别配置
const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

// 当前日志级别（可通过环境变量或 localStorage 配置）
function getLogLevel(): LogLevel {
  // 开发环境默认 debug，生产环境默认 info
  const envLevel = import.meta.env.DEV ? 'debug' : 'info'
  // 可选：从 localStorage 读取用户配置
  const stored = typeof window !== 'undefined' ? localStorage.getItem('loglevel') : null
  return (stored as LogLevel) || envLevel
}

function shouldLog(level: LogLevel): boolean {
  return LEVELS[level] >= LEVELS[getLogLevel()]
}

// 格式化时间
function formatTime(): string {
  return new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

// 添加日志到存储
function addToStorage(entry: LogEntry) {
  storedLogs.push(entry)
  // 限制最大数量
  if (storedLogs.length > MAX_LOGS) {
    storedLogs.shift()
  }
  // 通知订阅者
  subscribers.forEach((sub) => {
    try {
      sub(entry)
    } catch (e) {
      console.error('Log subscriber error:', e)
    }
  })
}

// 基础日志函数
function createLog(level: LogLevel, category?: string) {
  return (msg: string, context?: Record<string, unknown>) => {
    if (!shouldLog(level)) return

    const entry: LogEntry = {
      level: level.toUpperCase(),
      time: formatTime(),
      timestamp: Date.now(),
      name: 'AimForge',
      msg,
      context,
      category,
    }

    // 添加到存储
    addToStorage(entry)

    // 根据级别选择 console 方法
    const consoleMethod = level === 'error' ? console.error
      : level === 'warn' ? console.warn
      : level === 'info' ? console.info
      : console.debug

    // 格式化输出
    const prefix = `[${entry.time}] [${level === 'error' ? '31m' : level === 'warn' ? '33m' : level === 'info' ? '32m' : '90m'}${entry.level}[0m] [${entry.name}]`

    if (context) {
      consoleMethod(`${prefix} ${msg}`, context)
    } else {
      consoleMethod(`${prefix} ${msg}`)
    }
  }
}

// 主日志对象
export const logger = {
  debug: createLog('debug'),
  info: createLog('info'),
  warn: createLog('warn'),
  error: createLog('error'),
}

// 便捷导出
export const log = {
  debug: logger.debug,
  info: logger.info,
  warn: logger.warn,
  error: logger.error,
}

// ==================== 场景化日志 ====================

// 屏幕捕获相关日志
export const captureLogger = {
  start: (windowId: string, fps: number) => {
    const entry: LogEntry = {
      level: 'INFO',
      time: formatTime(),
      timestamp: Date.now(),
      name: 'AimForge',
      msg: `开始屏幕捕获: ${windowId}`,
      context: { windowId, fps },
      category: 'capture',
    }
    addToStorage(entry)
    logger.info(`开始屏幕捕获: ${windowId}`, { windowId, fps })
  },

  stop: () => {
    const entry: LogEntry = {
      level: 'INFO',
      time: formatTime(),
      timestamp: Date.now(),
      name: 'AimForge',
      msg: '停止屏幕捕获',
      category: 'capture',
    }
    addToStorage(entry)
    logger.info('停止屏幕捕获')
  },

  frame: (frameId: string, size: number) =>
    logger.debug(`捕获关键帧: ${frameId}`, { frameId, size, category: 'capture' }),

  windowList: (count: number) =>
    logger.info(`获取窗口列表: ${count} 个窗口`, { count, category: 'capture' }),

  error: (err: Error, context: string) =>
    logger.error(`捕获错误 [${context}]`, { error: err.message, stack: err.stack, category: 'capture' }),
}

// 推理相关日志
export const inferenceLogger = {
  start: (modelId: string, imageSize: number) =>
    logger.info(`开始推理: ${modelId}`, { modelId, imageSize, category: 'inference' }),

  result: (detections: number, time: number) =>
    logger.debug(`推理完成: ${detections} 个目标, ${time}ms`, { detections, time, category: 'inference' }),

  batch: (count: number, totalTime: number) =>
    logger.info(`批量推理完成: ${count} 张图片, 平均 ${(totalTime / count).toFixed(1)}ms/张`, { count, totalTime, category: 'inference' }),

  error: (err: Error) =>
    logger.error(`推理错误: ${err.message}`, { error: err.message, category: 'inference' }),
}

// API 相关日志
export const apiLogger = {
  request: (method: string, url: string, params?: unknown) =>
    logger.debug(`→ ${method} ${url}`, params ? { params, category: 'api' } : { category: 'api' }),

  response: (url: string, status: number, time: number) => {
    const isSuccess = status >= 200 && status < 300
    const logFn = isSuccess ? logger.debug : logger.warn
    logFn(`← ${status} ${url} (${time}ms)`, { status, time, category: 'api' })
  },

  error: (url: string, status: number, err: Error) =>
    logger.error(`✗ ${status} ${url}`, { status, error: err.message, category: 'api' }),
}

// 训练相关日志
export const trainLogger = {
  start: (config: { model: string; dataset: string; epochs: number }) =>
    logger.info(`开始训练: ${config.model}`, { ...config, category: 'train' }),

  epoch: (epoch: number, total: number, loss: number, accuracy: number) =>
    logger.info(`Epoch ${epoch}/${total}: loss=${loss.toFixed(4)}, acc=${(accuracy * 100).toFixed(1)}%`, { epoch, total, loss, accuracy, category: 'train' }),

  complete: (time: number, metrics: Record<string, number>) =>
    logger.info(`训练完成, 耗时 ${(time / 60).toFixed(1)} 分钟`, { ...metrics, category: 'train' }),

  error: (err: Error) =>
    logger.error(`训练错误: ${err.message}`, { error: err.message, category: 'train' }),
}

// UI 事件日志
export const uiLogger = {
  pageView: (page: string) =>
    logger.info(`页面访问: ${page}`, { page, category: 'ui' }),

  action: (action: string, label?: string) =>
    logger.info(`用户操作: ${action}`, { action, label, category: 'ui' }),

  error: (err: Error, component: string) =>
    logger.error(`UI 错误 [${component}]`, { component, error: err.message, category: 'ui' }),
}

// ==================== 日志查看器 ====================

export interface LogFilter {
  level?: LogLevel | LogLevel[]
  category?: string | string[]
  search?: string
  startTime?: number
  endTime?: number
}

export interface LogViewer {
  // 获取所有日志
  getLogs: () => LogEntry[]
  // 获取过滤后的日志
  getFilteredLogs: (filter: LogFilter) => LogEntry[]
  // 清空日志
  clear: () => void
  // 订阅新日志
  subscribe: (callback: LogSubscriber) => () => void
  // 获取日志数量
  count: () => number
}

export const LogViewer: LogViewer = {
  getLogs: () => [...storedLogs],

  getFilteredLogs: (filter: LogFilter) => {
    let result = [...storedLogs]

    // 按级别过滤
    if (filter.level) {
      const levels = Array.isArray(filter.level) ? filter.level : [filter.level]
      const levelValues = levels.map((l) => LEVELS[l])
      result = result.filter((log) => levelValues.includes(LEVELS[log.level.toLowerCase() as LogLevel]))
    }

    // 按分类过滤
    if (filter.category) {
      const categories = Array.isArray(filter.category) ? filter.category : [filter.category]
      result = result.filter((log) => log.category && categories.includes(log.category))
    }

    // 按关键词搜索
    if (filter.search) {
      const searchLower = filter.search.toLowerCase()
      result = result.filter(
        (log) =>
          log.msg.toLowerCase().includes(searchLower) ||
          (log.context && JSON.stringify(log.context).toLowerCase().includes(searchLower))
      )
    }

    // 按时间范围过滤
    if (filter.startTime) {
      result = result.filter((log) => log.timestamp >= filter.startTime!)
    }
    if (filter.endTime) {
      result = result.filter((log) => log.timestamp <= filter.endTime!)
    }

    return result
  },

  clear: () => {
    storedLogs.length = 0
  },

  subscribe: (callback: LogSubscriber) => {
    subscribers.add(callback)
    // 返回取消订阅函数
    return () => {
      subscribers.delete(callback)
    }
  },

  count: () => storedLogs.length,
}

export default logger