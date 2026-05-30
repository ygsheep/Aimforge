from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


# ============== Capture Models ==============

class WindowRect(BaseModel):
    """窗口矩形区域"""
    x: int = Field(default=0, description="X坐标")
    y: int = Field(default=0, description="Y坐标")
    width: int = Field(description="宽度")
    height: int = Field(description="高度")


class WindowInfo(BaseModel):
    """窗口信息 - v1.2规范"""
    id: str = Field(description="窗口ID，用于捕获请求")
    title: str = Field(description="窗口标题")
    class_name: str = Field(description="窗口类名")
    process_id: int = Field(description="进程ID")
    rect: WindowRect = Field(description="窗口矩形区域")


class MonitorInfo(BaseModel):
    """显示器信息"""
    index: int = Field(description="显示器索引(从1开始)")
    name: str = Field(description="显示器名称")
    width: int = Field(description="宽度(像素)")
    height: int = Field(description="高度(像素)")
    is_primary: bool = Field(default=False, description="是否为主屏")


class CaptureStartRequest(BaseModel):
    """启动捕获请求 - v1.2规范"""
    window_id: str = Field(description="窗口ID，来源于 GET /api/capture/windows")
    fps: int = Field(default=30, ge=1, le=60, description="帧率 (1-60)")
    quality: int = Field(default=80, ge=0, le=100, description="JPEG质量 (0-100)")
    scale: float = Field(default=1.0, ge=0.1, le=2.0, description="图像缩放比例")


class CaptureConfig(BaseModel):
    """捕获配置"""
    fps: int = Field(description="帧率")
    quality: int = Field(description="质量")
    width: int = Field(description="宽度")
    height: int = Field(description="高度")
    codec: str = Field(default="jpeg", description="编码格式")


class CaptureStatusResponse(BaseModel):
    """捕获状态响应 - v1.2规范"""
    is_capturing: bool = Field(description="是否正在捕获")
    window_id: Optional[str] = Field(default=None, description="当前捕获的窗口ID")
    fps: int = Field(description="当前帧率")
    quality: int = Field(description="当前质量设置")
    scale: float = Field(description="当前缩放比例")


class ActiveCaptureResponse(BaseModel):
    """活跃捕获会话响应 - v1.2规范"""
    id: str = Field(description="会话ID")
    window_id: str = Field(description="窗口ID")
    status: str = Field(description="会话状态 (running/stopped)")
    fps: int = Field(description="帧率")
    started_at: Optional[datetime] = Field(default=None, description="开始时间")


class SaveFrameRequest(BaseModel):
    """保存帧请求 - v1.2规范"""
    frame_data: str = Field(description="Base64编码的图像数据")


class FrameSaveResponse(BaseModel):
    """保存帧响应 - v1.2规范"""
    frame_id: str = Field(description="帧ID")
    image_path: str = Field(description="保存的文件路径")


# ============== Inference Models ==============

class BBox(BaseModel):
    """边界框 - v1.2规范"""
    x: float = Field(description="X坐标(左上角)")
    y: float = Field(description="Y坐标(左上角)")
    width: float = Field(description="宽度")
    height: float = Field(description="高度")


class DetectionResult(BaseModel):
    """单个检测结果 - v1.2规范"""
    id: str = Field(description="检测结果ID")
    class_id: int = Field(description="类别ID")
    class_name: str = Field(description="类别名称")
    confidence: float = Field(description="置信度")
    bbox: BBox = Field(description="边界框")


class InferenceRequest(BaseModel):
    """推理请求 - v1.2规范"""
    image: str = Field(description="Base64编码的图像")
    confidence: float = Field(default=0.5, ge=0.0, le=1.0, description="置信度阈值")
    iou_threshold: float = Field(default=0.45, ge=0.0, le=1.0, description="IOU阈值")


class InferenceResponse(BaseModel):
    """推理响应 - v1.2规范"""
    success: bool = Field(description="是否成功")
    detections: List[DetectionResult] = Field(description="检测结果列表")
    inference_time: float = Field(description="推理耗时(毫秒)")
    model_name: str = Field(description="使用的模型名称")


class BatchInferenceRequest(BaseModel):
    """批量推理请求 - v1.2规范"""
    images: List[str] = Field(description="Base64编码的图像列表")
    confidence: float = Field(default=0.5, ge=0.0, le=1.0, description="置信度阈值")


class BatchInferenceResult(BaseModel):
    """批量推理结果项 - v1.2规范"""
    image_index: int = Field(description="图像索引")
    detections: List[DetectionResult] = Field(description="检测结果列表")


class BatchInferenceResponse(BaseModel):
    """批量推理响应 - v1.2规范"""
    results: List[BatchInferenceResult] = Field(description="推理结果列表")
    total_time: float = Field(description="总耗时(毫秒)")
    avg_time: float = Field(description="平均耗时(毫秒)")


class InferenceStats(BaseModel):
    """推理统计 - v1.2规范"""
    total_inferences: int = Field(description="总推理次数")
    avg_inference_time: float = Field(description="平均推理耗时(毫秒)")
    fps: float = Field(description="推理帧率")
    gpu_memory_used: int = Field(description="已使用GPU显存(MB)")
    gpu_memory_total: int = Field(description="总GPU显存(MB)")


# ============== Label Models ==============

class Point(BaseModel):
    """点坐标"""
    x: float = Field(description="X坐标")
    y: float = Field(description="Y坐标")


class BBoxShape(BaseModel):
    """边界框形状 - v1.2规范"""
    type: str = Field(default="rect", description="形状类型: rect(矩形), circle(圆形), polygon(多边形)")
    x: Optional[float] = Field(default=None, description="X坐标(矩形)")
    y: Optional[float] = Field(default=None, description="Y坐标(矩形)")
    width: Optional[float] = Field(default=None, description="宽度(矩形)")
    height: Optional[float] = Field(default=None, description="高度(矩形)")
    cx: Optional[float] = Field(default=None, description="圆心X坐标(圆形)")
    cy: Optional[float] = Field(default=None, description="圆心Y坐标(圆形)")
    radius: Optional[float] = Field(default=None, description="半径(圆形)")


class LabelObject(BaseModel):
    """标注对象 - v1.2规范"""
    id: str = Field(description="对象ID")
    class_id: int = Field(description="类别ID")
    class_name: str = Field(description="类别名称")
    bbox: BBoxShape = Field(description="边界框形状")
    is_manual: bool = Field(default=False, description="是否手动标注")
    verified: bool = Field(default=False, description="是否已验证")


class Annotation(BaseModel):
    """单个标注"""
    id: str = Field(description="标注ID")
    class_id: int = Field(description="类别ID")
    class_name: str = Field(description="类别名称")
    shape_type: str = Field(description="形状类型: rectangle, circle, polygon, point")
    bbox: Optional[BBox] = Field(default=None, description="边界框")
    center: Optional[Point] = Field(default=None, description="中心点")
    radius: Optional[float] = Field(default=None, description="半径")
    points: Optional[List[Point]] = Field(default=None, description="点列表")
    attributes: Dict[str, Any] = Field(default_factory=dict, description="其他属性")


class FrameAnnotation(BaseModel):
    """帧标注"""
    frame_id: str = Field(description="帧ID")
    image_path: str = Field(description="图像路径")
    width: int = Field(description="图像宽度")
    height: int = Field(description="图像高度")
    annotations: List[LabelObject] = Field(description="标注列表")
    created_at: Optional[datetime] = Field(default=None, description="创建时间")
    updated_at: Optional[datetime] = Field(default=None, description="更新时间")


class LabelSaveRequest(BaseModel):
    """保存标注请求 - v1.2规范"""
    frame_id: str = Field(description="帧ID")
    image_path: str = Field(description="图像路径")
    width: int = Field(description="图像宽度")
    height: int = Field(description="图像高度")
    objects: List[LabelObject] = Field(description="标注对象列表")


class LabelListResponse(BaseModel):
    """标注列表响应 - v1.2规范"""
    items: List[FrameAnnotation] = Field(description="标注列表")
    total: int = Field(description="总数量")
    page: int = Field(default=1, description="当前页码")
    page_size: int = Field(default=20, description="每页数量")


class BatchInferRequest(BaseModel):
    """批量推理请求 - v1.2规范"""
    frame_ids: List[str] = Field(description="帧ID列表")
    confidence: float = Field(default=0.5, ge=0.0, le=1.0, description="置信度阈值")


class BatchInferResult(BaseModel):
    """批量推理结果项 - v1.2规范"""
    frame_id: str = Field(description="帧ID")
    detections: List[DetectionResult] = Field(description="检测结果列表")


class BatchInferResponse(BaseModel):
    """批量推理响应 - v1.2规范"""
    results: List[BatchInferResult] = Field(description="推理结果列表")


# ============== Model Models ==============

class ModelInfo(BaseModel):
    """模型信息 - v1.2规范"""
    name: str = Field(description="模型名称")
    path: str = Field(description="模型路径")
    input_shape: Optional[List[int]] = Field(default=None, description="输入形状")
    output_shape: Optional[List[int]] = Field(default=None, description="输出形状")
    classes: List[str] = Field(description="类别列表")
    loaded: bool = Field(default=False, description="是否已加载")
    size_mb: Optional[float] = Field(default=None, description="模型大小(MB)")
    created_at: Optional[str] = Field(default=None, description="创建时间")
    framework: Optional[str] = Field(default=None, description="框架")
    accuracy: Optional[float] = Field(default=None, description="准确率")


class ModelLoadRequest(BaseModel):
    """加载模型请求 - v1.2规范"""
    name: str = Field(description="模型名称")


class ModelListResponse(BaseModel):
    """模型列表响应 - v1.2规范"""
    models: List[ModelInfo] = Field(description="模型列表")
    current_model: Optional[str] = Field(default=None, description="当前使用的模型")


# ============== Train Models ==============

class TrainConfig(BaseModel):
    """训练配置"""
    model_name: str = Field(description="模型名称")
    dataset_path: str = Field(description="数据集路径")
    epochs: int = Field(default=100, ge=1, le=1000, description="训练轮数")
    batch_size: int = Field(default=16, ge=1, le=128, description="批量大小")
    learning_rate: float = Field(default=0.001, ge=0.00001, le=0.1, description="学习率")
    weight_decay: float = Field(default=0.0005, ge=0.0, le=0.01, description="权重衰减")
    img_size: int = Field(default=640, ge=320, le=1280, description="图像尺寸")
    device: str = Field(default="cuda:0", description="设备")
    workers: int = Field(default=4, ge=1, le=16, description="工作线程数")
    pretrained: bool = Field(default=True, description="是否使用预训练权重")
    resume: bool = Field(default=False, description="是否恢复训练")


class TrainProgress(BaseModel):
    """训练进度"""
    epoch: int = Field(description="当前轮数")
    total_epochs: int = Field(description="总轮数")
    step: int = Field(description="当前步数")
    total_steps: int = Field(description="总步数")
    loss: float = Field(description="损失值")
    metrics: Dict[str, float] = Field(description="评估指标")
    eta_seconds: int = Field(description="预计剩余时间(秒)")
    learning_rate: float = Field(description="当前学习率")


class TrainStartResponse(BaseModel):
    """训练启动响应"""
    job_id: str = Field(description="任务ID")
    config: TrainConfig = Field(description="训练配置")


# ============== Export Models ==============

class ExportFormat(str, Enum):
    """导出格式"""
    YOLO = "yolo"
    COCO = "coco"
    VOC = "voc"
    OBB = "obb"


class ExportRequest(BaseModel):
    """导出请求"""
    dataset_path: str = Field(description="数据集路径")
    output_format: ExportFormat = Field(description="导出格式")
    output_dir: str = Field(description="输出目录")
    annotation_type: str = Field(default="rectangle", description="标注类型: rectangle 或 obb")
    split_train_val: bool = Field(default=True, description="是否划分训练集和验证集")
    train_ratio: float = Field(default=0.8, ge=0.5, le=1.0, description="训练集比例")


class ExportResponse(BaseModel):
    """导出响应"""
    success: bool = Field(description="是否成功")
    output_dir: str = Field(description="输出目录")
    files: List[str] = Field(description="生成的文件列表")
    stats: Dict[str, int] = Field(description="统计信息")


# ============== LLM Models ==============

class ChatMessage(BaseModel):
    """聊天消息"""
    role: str = Field(description="角色: system, user, assistant")
    content: str = Field(description="消息内容")


class ChatRequest(BaseModel):
    """聊天请求"""
    messages: List[ChatMessage] = Field(description="消息列表")
    model: str = Field(default="gpt-3.5-turbo", description="模型名称")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="温度参数")
    max_tokens: int = Field(default=2048, ge=1, le=8192, description="最大token数")
    stream: bool = Field(default=False, description="是否流式输出")


class ChatResponse(BaseModel):
    """聊天响应"""
    success: bool = Field(description="是否成功")
    message: ChatMessage = Field(description="回复消息")
    usage: Dict[str, int] = Field(description="使用统计")


# ============== Common Models ==============

class ResponseCode(int):
    """响应码枚举"""
    SUCCESS = 0
    BAD_REQUEST = 400
    NOT_FOUND = 404
    SERVER_ERROR = 500
    MODEL_NOT_FOUND = 1001
    CAPTURE_ERROR = 1002
    INFERENCE_ERROR = 1003


class SuccessResponse(BaseModel):
    """通用成功响应"""
    code: int = Field(default=0, description="响应码")
    message: str = Field(default="Success", description="响应消息")
    data: Optional[Any] = Field(default=None, description="响应数据")


class ErrorResponse(BaseModel):
    """错误响应"""
    code: int = Field(default=400, description="错误码")
    message: str = Field(description="错误消息")
    details: Optional[Any] = Field(default=None, description="详细信息")


class StatusResponse(BaseModel):
    """通用状态响应"""
    success: bool = Field(description="是否成功")
    message: str = Field(description="响应消息")
    data: Optional[Dict[str, Any]] = Field(default=None, description="响应数据")


class ErrorResponseOld(BaseModel):
    """旧版错误响应(兼容)"""
    error: str = Field(description="错误信息")
    detail: Optional[str] = Field(default=None, description="详细信息")
    code: int = Field(default=400, description="错误码")