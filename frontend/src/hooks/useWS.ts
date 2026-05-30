// 统一的 WebSocket Hook - 支持统一 baseURL

import { useEffect, useCallback, useRef, useState } from 'react'
import useWebSocket, { ReadyState } from 'react-use-websocket'
import { getWsUrl } from '../api/client'
import { logger } from '../utils/logger'

// ===========================================
// 类型定义 (符合 API 文档 v1.2)
// ===========================================

/** WebSocket 消息类型 */
export type WSMessageType =
  | 'subscribe'
  | 'unsubscribe'
  | 'frame'
  | 'detection'
  | 'log'
  | 'error'
  | 'train_progress'
  | 'pong'
  | 'system_status'
  | 'event'
  | 'heartbeat'

/** 服务端推送消息 */
export interface WSPush {
  type: WSMessageType
  payload: unknown
  timestamp: number
}

/** 订阅请求 */
export interface WSSubscribeRequest {
  type: 'subscribe'
  channels: WSChannel[]
}

/** 取消订阅请求 */
export interface WSUnsubscribeRequest {
  type: 'unsubscribe'
  channels: WSChannel[]
}

/** 可订阅的频道 */
export type WSChannel = 'capture' | 'inference' | 'logs' | 'train' | 'system'

/** 帧元数据（JSON消息） */
export interface WSFrameMetadata {
  type: 'frame'
  frame_id: string
  timestamp: number
}

/** 检测结果 */
export interface WSDetectionData {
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

export interface UseWSOptions {
  /** WebSocket 路径 (会自动拼接 WS_BASE), 默认 /ws */
  path?: string
  /** 需要订阅的频道 */
  subscribeChannels?: WSChannel[]
  /** 是否自动连接 */
  autoConnect?: boolean
  /** 连接成功后是否自动重连 */
  shouldReconnect?: () => boolean
  /** 收到消息回调 */
  onMessage?: (data: WSPush) => void
  /** 收到帧元数据回调（JSON消息） */
  onFrameMetadata?: (data: WSFrameMetadata) => void
  /** 收到二进制帧数据回调 */
  onBinaryFrame?: (data: Uint8Array) => void
  /** 收到检测结果回调 */
  onDetection?: (data: WSDetectionData) => void
  /** 连接状态变化回调 */
  onReadyStateChange?: (state: ReadyState) => void
  /** 错误回调 */
  onError?: (error: Event) => void
}

export interface UseWSReturn {
  /** 发送消息 */
  sendMessage: (data: string) => void
  /** 发送 JSON */
  sendJson: (data: unknown) => void
  /** 订阅频道 */
  subscribe: (channels: WSChannel[]) => void
  /** 取消订阅频道 */
  unsubscribe: (channels: WSChannel[]) => void
  /** 连接状态 */
  readyState: ReadyState
  /** 是否正在连接 */
  isConnecting: boolean
  /** 是否已连接 */
  isConnected: boolean
  /** 最后收到的消息 */
  lastMessage: MessageEvent | null
  /** 最后收到的 JSON 消息 */
  lastJson: WSPush | null
}

/**
 * 统一的 WebSocket Hook
 * - 自动使用统一的 WS_BASE
 * - 自动解析 JSON
 * - 支持频道订阅
 * - 提供类型安全的接口
 * - 支持二进制帧数据
 *
 * @example
 * const { subscribe, isConnected, onFrameMetadata, onBinaryFrame } = useWS({
 *   path: '/ws/capture',
 *   subscribeChannels: ['capture'],
 *   onFrameMetadata: (meta) => console.log('frame:', meta.frame_id),
 *   onBinaryFrame: (bytes) => console.log('binary:', bytes.length),
 * })
 */
export function useWS(options: UseWSOptions = {}): UseWSReturn {
  const {
    path = '/ws',
    subscribeChannels,
    autoConnect = true,
    shouldReconnect = () => true,
    onMessage,
    onFrameMetadata,
    onBinaryFrame,
    onDetection,
    onReadyStateChange,
    onError,
  } = options

  const [lastJson, setLastJson] = useState<WSPush | null>(null)
  const onMessageRef = useRef(onMessage)
  const onFrameMetadataRef = useRef(onFrameMetadata)
  const onBinaryFrameRef = useRef(onBinaryFrame)
  const onDetectionRef = useRef(onDetection)
  const onReadyStateChangeRef = useRef(onReadyStateChange)
  const onErrorRef = useRef(onError)
  const subscribedRef = useRef(false)
  const lastFrameIdRef = useRef<string>('')

  // 保持 ref 更新
  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    onFrameMetadataRef.current = onFrameMetadata
  }, [onFrameMetadata])

  useEffect(() => {
    onBinaryFrameRef.current = onBinaryFrame
  }, [onBinaryFrame])

  useEffect(() => {
    onDetectionRef.current = onDetection
  }, [onDetection])

  useEffect(() => {
    onReadyStateChangeRef.current = onReadyStateChange
  }, [onReadyStateChange])

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  const fullUrl = getWsUrl(path)

  const { sendMessage, lastMessage, readyState } = useWebSocket(
    fullUrl,
    {
      shouldReconnect,
      reconnectAttempts: 10,
      reconnectInterval: 3000,
      // 处理二进制数据
      shareMethod: true,
      filter: (message) => {
        // 返回 false 表示不过滤，让 onMessage 处理
        // 二进制数据通过 onMessage 处理
        return false
      },
      onMessage: async (event) => {
        // 检查是否为二进制数据
        if (event.data instanceof Blob) {
          // 二进制帧数据
          try {
            const arrayBuffer = await event.data.arrayBuffer()
            const bytes = new Uint8Array(arrayBuffer)
            logger.info(`[WS] Binary frame received: ${bytes.length} bytes`)
            onBinaryFrameRef.current?.(bytes)
          } catch (e) {
            logger.error('[WS] 处理二进制数据失败', { error: e })
          }
          return
        }

        // JSON 文本消息
        try {
          const data = JSON.parse(event.data) as WSPush
          setLastJson(data)

          // 帧元数据（JSON 消息）
          if (data.type === 'frame') {
            lastFrameIdRef.current = (data as unknown as WSFrameMetadata).frame_id
            onFrameMetadataRef.current?.(data as unknown as WSFrameMetadata)
          }

          // 其他消息类型
          onMessageRef.current?.(data)

          if (data.type === 'detection' && onDetectionRef.current) {
            onDetectionRef.current(data.payload as WSDetectionData)
          }
        } catch (e) {
          logger.error('[WS] 解析消息失败', { error: e })
        }
      },
      onOpen: () => {
        logger.info(`[WS] Connected: ${fullUrl}`)
        // 自动订阅频道
        if (subscribeChannels?.length && !subscribedRef.current) {
          setTimeout(() => {
            sendMessage(JSON.stringify({
              type: 'subscribe',
              channels: subscribeChannels,
            }))
            subscribedRef.current = true
          }, 100)
        }
      },
      onClose: () => {
        logger.info(`[WS] Disconnected: ${fullUrl}`)
        subscribedRef.current = false
      },
      onError: (event) => {
        logger.error(`[WS] Error: ${fullUrl}`, { event })
        onErrorRef.current?.(event)
      },
    },
    autoConnect
  )

  // 连接状态变化回调
  useEffect(() => {
    onReadyStateChangeRef.current?.(readyState)
  }, [readyState])

  const sendJson = useCallback(
    (data: unknown) => {
      sendMessage(JSON.stringify(data))
    },
    [sendMessage]
  )

  // 订阅频道
  const subscribe = useCallback(
    (channels: WSChannel[]) => {
      sendJson({ type: 'subscribe', channels })
    },
    [sendJson]
  )

  // 取消订阅频道
  const unsubscribe = useCallback(
    (channels: WSChannel[]) => {
      sendJson({ type: 'unsubscribe', channels })
    },
    [sendJson]
  )

  return {
    sendMessage,
    sendJson,
    subscribe,
    unsubscribe,
    readyState,
    isConnecting: readyState === ReadyState.CONNECTING,
    isConnected: readyState === ReadyState.OPEN,
    lastMessage,
    lastJson,
  }
}

/**
 * WebSocket 端点 (符合 API 文档 v1.2)
 * 注意: 所有 WebSocket 消息通过单一连接 /ws 收发，通过订阅主题区分
 */
export const WS_ENDPOINTS = {
  /** WebSocket 连接地址 (单一端点) */
  MAIN: '/ws',

  /** 频道 - 用于订阅消息 */
  CHANNELS: {
    CAPTURE: 'capture',
    INFERENCE: 'inference',
    LOGS: 'logs',
    TRAIN: 'train',
    SYSTEM: 'system',
  } as const,
} as const

export default useWS