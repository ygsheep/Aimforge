// 捕获控制栏组件

import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useWS, WSFrameMetadata } from '../../../hooks/useWS'
import { useCaptureStore } from '../../../stores/captureStore'
import { captureApi, WindowInfo } from '../../../services/capture'
import { Skeleton } from '../../../components/Skeleton'

export function CaptureControls() {
  const queryClient = useQueryClient()
  const [selectedWindow, setSelectedWindow] = useState('')
  const [fps, setFps] = useState(30)

  // 缓存最新的帧元数据（用于关联二进制帧）
  const latestMetadataRef = useRef<WSFrameMetadata | null>(null)

  // ===========================================
  // 1. 始终查询捕获状态 (由服务器决定)
  // ===========================================
  const { data: captureStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['captureStatus'],
    queryFn: () => captureApi.getStatus(),
    staleTime: 5000,
    refetchInterval: 5000,
  })

  // ✅ 根据服务器返回的状态决定是否在捕获
  const isCapturing = captureStatus?.status === 'running'
  const currentSessionId = captureStatus?.session_id || null

  // ===========================================
  // 2. WebSocket: 捕获时自动接收帧
  // ===========================================
  const { isConnected: wsConnected, subscribe, unsubscribe } = useWS({
    path: '/ws/capture',  // 连接到帧流端点
    subscribeChannels: isCapturing ? ['capture'] : [],
    onFrameMetadata: (meta) => {
      console.log('[WS] 帧元数据:', meta.frame_id, '时间戳:', meta.timestamp)
      // 缓存元数据，等待二进制帧
      latestMetadataRef.current = meta
    },
    onBinaryFrame: (bytes: Uint8Array) => {
      const meta = latestMetadataRef.current
      const frameData = {
        frameId: meta?.frame_id || String(Date.now()),
        timestamp: meta?.timestamp || Date.now(),
        data: bytes,
      }

      // 保存到历史帧队列（最多10帧）
      useCaptureStore.getState().addFrameToHistory(frameData)
      useCaptureStore.getState().incrementFrameCount()
      console.log('[WS] Binary frame:', bytes.length, 'bytes, frameId:', frameData.frameId)
    },
  })

  // 自动订阅/取消订阅
  useEffect(() => {
    if (isCapturing) {
      subscribe(['capture'])
    } else {
      unsubscribe(['capture'])
    }
  }, [isCapturing, subscribe, unsubscribe])

  // ===========================================
  // 3. 获取窗口列表
  // ===========================================
  const { data: windows, isLoading: windowsLoading, error, refetch } = useQuery({
    queryKey: ['windows'],
    queryFn: () => captureApi.listWindows(),
    staleTime: 30000,
    refetchOnWindowFocus: false,
  })

  // ===========================================
  // 4. 开始捕获 mutation
  // ===========================================
  const startMutation = useMutation({
    mutationFn: ({ windowId, fps }: { windowId: string; fps: number }) =>
      captureApi.startCapture({ window_id: windowId, fps }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['captureStatus'] })
    },
    onError: (error) => {
      console.error('启动捕获失败:', error)
    },
  })

  // ===========================================
  // 5. 停止捕获 mutation
  // ===========================================
  const stopMutation = useMutation({
    mutationFn: () => captureApi.stopCapture(currentSessionId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['captureStatus'] })
    },
    onError: (error) => {
      console.error('停止捕获失败:', error)
    },
  })

  // ===========================================
  // 6. 事件处理
  // ===========================================
  const handleWindowChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedWindow(e.target.value)
  }

  const handleFpsChange = (newFps: number) => {
    if (isCapturing) return // 捕获中禁止切换帧率
    setFps(newFps)
  }

  const toggleCapture = () => {
    if (isCapturing) {
      stopMutation.mutate()
    } else if (selectedWindow) {
      startMutation.mutate({ windowId: selectedWindow, fps })
    }
  }

  // ===========================================
  // 7. 渲染数据
  // ===========================================
  const defaultWindows: WindowInfo[] = [
    { id: 'cs2', title: 'CS2.exe', class_name: '', process_id: 1234, rect: { x: 0, y: 0, width: 1920, height: 1080 } },
    { id: 'valorant', title: 'Valorant.exe', class_name: '', process_id: 5678, rect: { x: 0, y: 0, width: 1920, height: 1080 } },
    { id: 'apex', title: 'Apex.exe', class_name: '', process_id: 9012, rect: { x: 0, y: 0, width: 1920, height: 1080 } },
    { id: 'desktop', title: 'Desktop Capture', class_name: '', process_id: 0, rect: { x: 0, y: 0, width: 1920, height: 1080 } },
  ]

  const windowList: WindowInfo[] = windows?.length ? windows : defaultWindows

  const isPending = startMutation.isPending || stopMutation.isPending
  const isLoading = windowsLoading || statusLoading

  return (
    <section className="flex items-center justify-between bg-[#20201e] border border-[#3D3B39] p-1.5 rounded-lg">
      <div className="flex items-center gap-4">
        {/* 窗口选择器 */}
        <div className="flex flex-col gap-0.5">
          <label className="text-[8px] text-[#A39E9A] uppercase tracking-wider font-medium">
            源窗口
          </label>
          {isLoading ? (
            <Skeleton variant="rounded" width={120} height={22} />
          ) : (
            <select
              value={selectedWindow}
              onChange={handleWindowChange}
              disabled={isCapturing || !windowList.length}
              className="bg-[#363432] border border-[#3D3B39] text-[#e5e2df] text-[10px] px-2 py-0.5 rounded outline-none focus:border-[#d97757] disabled:opacity-50"
            >
              <option value="">选择窗口...</option>
              {windowList.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title || w.id}
                </option>
              ))}
            </select>
          )}
          {error && (
            <button onClick={() => refetch()} className="text-[#ffb4ab] text-[8px] hover:underline">
              刷新
            </button>
          )}
        </div>

        {/* FPS 选择器 */}
        <div className="flex flex-col gap-0.5">
          <label className="text-[8px] text-[#A39E9A] uppercase tracking-wider font-medium">帧率</label>
          <div className="flex border border-[#3D3B39] rounded overflow-hidden">
            {[1, 15, 30, 60].map((f) => (
              <button
                key={f}
                onClick={() => handleFpsChange(f)}
                disabled={isCapturing}
                className={`px-2 py-0.5 text-[10px] transition-colors ${
                  fps === f ? 'bg-[#d97757] text-white font-medium' : 'bg-[#363432] text-[#e5e2df] hover:bg-[#393937]'
                } ${f !== 60 ? 'border-r border-[#3D3B39]' : ''} ${isCapturing ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* 状态显示 */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-[#A39E9A]">
            状态:{' '}
            <span className={isCapturing ? 'text-[#61dac1]' : 'text-[#A39E9A]'}>
              {isCapturing ? '采集中' : '就绪'}
            </span>
          </span>
          <div className="flex items-center gap-1">
            <span
              className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-gray-500'}`}
              title={wsConnected ? 'WebSocket 已连接' : 'WebSocket 未连接'}
            />
            <span className="text-[9px] text-[#A39E9A] font-mono">
              {isCapturing && captureStatus?.fps ? `${captureStatus.fps} FPS` : '--'}
            </span>
          </div>
        </div>

        {/* 开始/停止按钮 */}
        <button
          onClick={toggleCapture}
          disabled={isPending || (!isCapturing && !selectedWindow)}
          className={`px-4 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed ${
            isCapturing ? 'bg-[#93000a] text-[#ffb4ab] hover:bg-[#ba1b1b]' : 'bg-[#d97757] text-white hover:opacity-90'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]">
            {isPending ? 'sync' : isCapturing ? 'stop_circle' : 'videocam'}
          </span>
          {isPending ? '处理中' : isCapturing ? '停止采集' : '开始采集'}
        </button>
      </div>
    </section>
  )
}

export default CaptureControls