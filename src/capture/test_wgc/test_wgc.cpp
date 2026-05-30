// test_wgc.cpp - 测试 Windows Graphics Capture API

#include <windows.h>
#include <d3d11.h>
#include <dxgi1_2.h>
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Graphics.Capture.h>
#include <winrt/Windows.Graphics.DirectX.h>
#include <winrt/Windows.Graphics.DirectX.Direct3D11.h>
#include <winrt/Windows.UI.h>
#include <windows.graphics.capture.interop.h>

#include <iostream>
#include <atomic>
#include <vector>
#include <string>

using namespace winrt;
using namespace Windows::Graphics::Capture;
using namespace Windows::Graphics::DirectX;
using namespace Windows::Graphics::DirectX::Direct3D11;

// 枚举窗口并返回第一个可捕获的窗口
struct WindowInfo {
    HWND hwnd;
    std::string title;
};

WindowInfo FindFirstCapturableWindow() {
    WindowInfo info = {nullptr, ""};

    auto enumWindowsProc = [](HWND hwnd, LPARAM lParam) -> BOOL {
        auto* infoPtr = reinterpret_cast<WindowInfo*>(lParam);

        // 检查窗口是否可见
        if (!IsWindowVisible(hwnd)) return TRUE;

        // 获取窗口标题
        int length = GetWindowTextLengthW(hwnd);
        if (length == 0) return TRUE;

        wchar_t* title = new wchar_t[length + 1];
        GetWindowTextW(hwnd, title, length + 1);

        // 检查窗口是否有标题
        if (wcslen(title) == 0) {
            delete[] title;
            return TRUE;
        }

        // 获取窗口类名
        wchar_t className[256];
        GetClassNameW(hwnd, className, 256);

        // 跳过一些系统窗口
        if (wcscmp(className, L"Shell_TrayWnd") == 0 ||
            wcscmp(className, L"Shell_SecondaryTrayWnd") == 0 ||
            wcscmp(className, L"Progman") == 0 ||
            wcscmp(className, L"WorkerW") == 0) {
            delete[] title;
            return TRUE;
        }

        // 转换为窄字符串
        int size = WideCharToMultiByte(CP_UTF8, 0, title, -1, nullptr, 0, nullptr, nullptr);
        infoPtr->title.resize(size);
        WideCharToMultiByte(CP_UTF8, 0, title, -1, &infoPtr->title[0], size, nullptr, nullptr);
        infoPtr->title.pop_back(); // 移除 null terminator

        infoPtr->hwnd = hwnd;
        delete[] title;

        return FALSE; // 停止枚举
    };

    EnumWindows(enumWindowsProc, reinterpret_cast<LPARAM>(&info));
    return info;
}

// 使用窗口句柄创建 GraphicsCaptureItem
GraphicsCaptureItem CreateCaptureItemFromHwnd(HWND hwnd) {
    // 使用 Windows::Graphics::Capture::GraphicsCaptureItem::CreateForWindow
    auto interop = winrt::get_activation_factory<GraphicsCaptureItem, IGraphicsCaptureItemInterop>();

    GraphicsCaptureItem item = nullptr;
    HRESULT hr = interop->CreateForWindow(hwnd, winrt::guid_of<ABI::Windows::Graphics::Capture::IGraphicsCaptureItem>(), winrt::put_abi(item));

    if (FAILED(hr) || !item) {
        std::cerr << "Failed to create GraphicsCaptureItem. HRESULT: " << hr << std::endl;
        return nullptr;
    }

    return item;
}

// 全局变量
winrt::com_ptr<ID3D11Device> g_device;
winrt::com_ptr<ID3D11DeviceContext> g_context;
std::atomic<bool> g_capturing{false};
std::atomic<int> g_frame_count{0};

// 创建 D3D11 设备
bool CreateD3DDevice() {
    UINT flags = D3D11_CREATE_DEVICE_BGRA_SUPPORT;
#ifdef _DEBUG
    flags |= D3D11_CREATE_DEVICE_DEBUG;
#endif

    HRESULT hr = D3D11CreateDevice(
        nullptr,
        D3D_DRIVER_TYPE_HARDWARE,
        nullptr,
        flags,
        nullptr,
        0,
        D3D11_SDK_VERSION,
        g_device.put(),
        nullptr,
        g_context.put()
    );

    if (FAILED(hr)) {
        std::cerr << "Failed to create D3D11 device. HRESULT: " << hr << std::endl;
        return false;
    }

    std::cout << "D3D11 device created successfully." << std::endl;
    return true;
}

// 检查 WGC 是否支持
bool IsCaptureSupported() {
    bool supported = GraphicsCaptureSession::IsSupported();
    if (supported) {
        std::cout << "Windows Graphics Capture is supported!" << std::endl;
    } else {
        std::cerr << "Windows Graphics Capture is NOT supported on this device." << std::endl;
        std::cerr << "Requires Windows 10 version 1803 or later." << std::endl;
    }
    return supported;
}

// 帧回调处理
void OnFrameArrived(Direct3D11CaptureFramePool const& sender, Windows::Foundation::IInspectable const&) {
    auto frame = sender.TryGetNextFrame();
    if (!frame) {
        return;
    }

    g_frame_count++;

    if (g_frame_count % 60 == 0) {
        std::cout << "Frame #" << g_frame_count.load() << " received" << std::endl;
    }

    frame.Close();
}

// 使用纯 COM 接口创建 IDirect3DDevice
IDirect3DDevice CreateWinRTDevice() {
    if (!g_device) {
        CreateD3DDevice();
    }

    // 获取 DXGI 设备
    com_ptr<IDXGIDevice> dxgiDevice = g_device.as<IDXGIDevice>();
    if (!dxgiDevice) {
        std::cerr << "Failed to get DXGI device." << std::endl;
        return nullptr;
    }

    // 将 IDXGIDevice 包装为 winrt::com_ptr<IUnknown>
    // 然后使用 WinRT 的接口查询
    winrt::com_ptr<IUnknown> unk;
    dxgiDevice.as(IID_PPV_ARGS(unk.put()));

    // 尝试 QueryInterface 到 IDirect3DDevice
    // GUID: {A37624AB-8D5F-4650-9D3E-9EAE3D9BC670}
    static const GUID IID_IDirect3DDevice =
        {0xa37624ab, 0x8d5f, 0x4650, {0x9d, 0x3e, 0x9e, 0xae, 0x3d, 0x9b, 0xc6, 0x70}};

    IDirect3DDevice d3dDevice = nullptr;
    HRESULT hr = unk.get()->QueryInterface(IID_IDirect3DDevice, reinterpret_cast<void**>(&d3dDevice));

    if (FAILED(hr) || !d3dDevice) {
        std::cerr << "Failed to get IDirect3DDevice via QueryInterface. HRESULT: 0x" << std::hex << hr << std::endl;

        // 尝试另一种方法：使用 DXGI device 的底层接口
        // 通过 IDXGIResource 获取
        com_ptr<IDXGIResource> dxgiResource;
        hr = dxgiDevice.as(IID_PPV_ARGS(dxgiResource.put()));
        if (SUCCEEDED(hr) && dxgiResource) {
            std::cout << "Got IDXGIResource, trying to get IDirect3DDevice..." << std::endl;
        }

        return nullptr;
    }

    return d3dDevice;
}

// 启动捕获
bool StartCapture(GraphicsCaptureItem const& item) {
    if (g_capturing) {
        std::cout << "Already capturing!" << std::endl;
        return false;
    }

    IDirect3DDevice d3dDevice = CreateWinRTDevice();

    if (!d3dDevice) {
        std::cerr << "Failed to create WinRT D3D device." << std::endl;
        return false;
    }

    std::cout << "WinRT D3D device created." << std::endl;

    auto size = item.Size();
    std::cout << "Capture item size: " << size.Width << "x" << size.Height << std::endl;

    auto framePool = Direct3D11CaptureFramePool::CreateFreeThreaded(
        d3dDevice,
        DirectXPixelFormat::B8G8R8A8UIntNormalized,
        2,
        size
    );

    if (!framePool) {
        std::cerr << "Failed to create frame pool." << std::endl;
        return false;
    }

    std::cout << "Frame pool created." << std::endl;

    framePool.FrameArrived(OnFrameArrived);

    auto session = framePool.CreateCaptureSession(item);
    if (!session) {
        std::cerr << "Failed to create capture session." << std::endl;
        return false;
    }

    session.IsCursorCaptureEnabled(false);
    session.StartCapture();

    g_capturing = true;
    std::cout << "Capture started! Press Enter to stop..." << std::endl;

    return true;
}

void PickAndCapture() {
    try {
        // 使用窗口枚举而不是 GraphicsCapturePicker
        std::cout << "Finding capturable window..." << std::endl;

        WindowInfo winInfo = FindFirstCapturableWindow();
        if (!winInfo.hwnd) {
            std::cerr << "No capturable window found!" << std::endl;
            return;
        }

        std::cout << "Found window: " << winInfo.title << std::endl;
        std::cout << "HWND: " << winInfo.hwnd << std::endl;

        // 创建 GraphicsCaptureItem
        auto item = CreateCaptureItemFromHwnd(winInfo.hwnd);
        if (!item) {
            std::cerr << "Failed to create capture item!" << std::endl;
            return;
        }

        std::cout << "Capture item created successfully." << std::endl;
        StartCapture(item);
    }
    catch (const winrt::hresult_error& e) {
        std::cerr << "WinRT exception code: 0x" << std::hex << e.code() << std::dec << std::endl;
    }
    catch (const std::exception& e) {
        std::cerr << "Std exception: " << e.what() << std::endl;
    }
    catch (...) {
        std::cerr << "Unknown exception caught!" << std::endl;
    }
}

void Cleanup() {
    g_capturing = false;
    g_device = nullptr;
    g_context = nullptr;
    std::cout << "Resources cleaned up." << std::endl;
}

int main() {
    std::cout << "=== Windows Graphics Capture Test ===" << std::endl;
    std::cout << std::endl;

    winrt::init_apartment();
    std::cout << "WinRT apartment initialized." << std::endl;

    if (!IsCaptureSupported()) {
        return 1;
    }

    if (!CreateD3DDevice()) {
        return 1;
    }

    std::cout << std::endl;
    std::cout << "Starting capture test..." << std::endl;
    std::cout << "A window will appear for you to select what to capture." << std::endl;
    std::cout << std::endl;

    PickAndCapture();

    if (g_capturing) {
        std::cin.get();
        std::cout << "Total frames captured: " << g_frame_count.load() << std::endl;
    }

    Cleanup();

    std::cout << "Test completed." << std::endl;
    return 0;
}
