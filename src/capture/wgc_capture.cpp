#include "wgc_capture.h"

#include <dxgi1_2.h>
#include <d3d11.h>
#include <d3dcompiler.h>

// C++/WinRT headers
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.Graphics.Capture.h>
#include <winrt/Windows.Graphics.DirectX.h>
#include <winrt/Windows.Graphics.DirectX.Direct3D11.h>
#include <winrt/Windows.System.Threading.h>
#include <winrt/Windows.UI.h>

using namespace winrt;
using namespace Windows::Graphics::Capture;
using namespace Windows::Graphics::DirectX;
using namespace Windows::Graphics::DirectX::Direct3D11;
using namespace Windows::System::Threading;
using namespace Windows::UI;

// Helper to convert wstring to hstring
winrt::hstring to_hstring(const std::wstring& str) {
    return winrt::hstring(str);
}

// Helper to convert hstring to wstring
std::wstring to_wstring(const winrt::hstring& hstr) {
    return hstr.c_str();
}

WGCCapture::WGCCapture() {
    initialize_d3d();
}

WGCCapture::~WGCCapture() {
    stop_capture();
    cleanup_capture();
}

bool WGCCapture::initialize_d3d() {
    // Create D3D11 device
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
        &m_device,
        nullptr,
        &m_context
    );

    if (FAILED(hr)) {
        OutputDebugStringA("Failed to create D3D11 device\n");
        return false;
    }

    // Create WinRT interop device
    m_d3dDevice = winrt::get_unknown(m_device);

    return true;
}

std::vector<MonitorInfo> WGCCapture::get_monitors() {
    std::vector<MonitorInfo> monitors;

    EnumDisplayMonitors(nullptr, nullptr, [](HMONITOR hMonitor, HDC, LPRECT, LPARAM lParam) {
        auto* monitors_ptr = reinterpret_cast<std::vector<MonitorInfo>*>(lParam);

        MonitorInfo info{};
        info.id = static_cast<int>(monitors_ptr->size());

        MONITORINFOEX mi{};
        mi.cb = sizeof(mi);
        if (GetMonitorInfo(hMonitor, &mi)) {
            info.x = mi.rcMonitor.left;
            info.y = mi.rcMonitor.top;
            info.width = mi.rcMonitor.right - mi.rcMonitor.left;
            info.height = mi.rcMonitor.bottom - mi.rcMonitor.top;

            // Get monitor name
            wchar_t name[256];
            if (GetMonitorName(hMonitor, name, _countof(name))) {
                info.name = name;
            } else {
                info.name = L"Monitor " + std::to_wstring(info.id);
            }
        }

        monitors_ptr->push_back(info);
        return TRUE;
    }, reinterpret_cast<LPARAM>(&monitors));

    return monitors;
}

std::vector<WindowInfo> WGCCapture::get_windows(bool visible_only, const std::wstring& process_name) {
    std::vector<WindowInfo> windows;

    EnumWindows([](HWND hwnd, LPARAM lParam) -> BOOL {
        auto* windows_ptr = reinterpret_cast<std::vector<WindowInfo>*>(lParam);

        // Skip hidden windows
        if (!IsWindowVisible(hwnd)) {
            return TRUE;
        }

        // Skip tool windows
        LONG style = GetWindowLong(hwnd, GWL_STYLE);
        if (style & WS_TOOLWINDOW) {
            return TRUE;
        }

        // Get window title
        int title_len = GetWindowTextLength(hwnd);
        if (title_len == 0) {
            return TRUE;
        }

        std::wstring title(title_len + 1, L'\0');
        GetWindowText(hwnd, &title[0], title_len + 1);
        title.resize(title_len);

        // Get process name
        DWORD pid;
        GetWindowThreadProcessId(hwnd, &pid);

        HANDLE hProcess = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, FALSE, pid);
        std::wstring proc_name;
        if (hProcess) {
            wchar_t name_buf[256];
            DWORD size = _countof(name_buf);
            if (QueryFullProcessImageName(hProcess, 0, name_buf, &size)) {
                proc_name = std::wstring(_wsplitpath(name_buf, nullptr, nullptr, nullptr, nullptr));
            }
            CloseHandle(hProcess);
        }

        WindowInfo info{};
        info.hwnd = reinterpret_cast<int>(hwnd);
        info.title = title;
        info.process_name = proc_name;
        info.is_visible = true;

        windows_ptr->push_back(info);
        return TRUE;
    }, reinterpret_cast<LPARAM>(&windows));

    // Filter by process name if specified
    if (!process_name.empty()) {
        std::vector<WindowInfo> filtered;
        for (const auto& w : windows) {
            if (w.process_name == process_name) {
                filtered.push_back(w);
            }
        }
        return filtered;
    }

    return windows;
}

std::vector<WindowInfo> WGCCapture::get_game_windows() {
    // Game windows are typically DirectX/OpenGL/Vulkan applications
    // We detect them by process name patterns and window style
    std::vector<WindowInfo> all_windows = get_windows(true);
    std::vector<WindowInfo> game_windows;

    // Common game process name patterns
    std::vector<std::wstring> game_patterns = {
        L"csgo", L"dota2", L"pubg", L"fortnite", L"leagueoflegends",
        L"overwatch", L"apex", L"valorant", L"genshin", L"honkai",
        L"roblox", L"minecraft", L"rust", L"cs2", L"pubgm"
    };

    for (const auto& w : all_windows) {
        std::wstring lower_proc = w.process_name;
        std::transform(lower_proc.begin(), lower_proc.end(), lower_proc.begin(), ::tolower);

        bool is_game = false;
        for (const auto& pattern : game_patterns) {
            if (lower_proc.find(pattern) != std::wstring::npos) {
                is_game = true;
                break;
            }
        }

        // Also check if it's a fullscreen window (likely game)
        if (!is_game) {
            HWND hwnd = reinterpret_cast<HWND>(w.hwnd);
            RECT rect;
            if (GetWindowRect(hwnd, &rect)) {
                int screen_w = GetSystemMetrics(SM_CXSCREEN);
                int screen_h = GetSystemMetrics(SM_CYSCREEN);
                if (rect.right - rect.left >= screen_w && rect.bottom - rect.top >= screen_h) {
                    // Fullscreen window, likely game
                    // But skip taskbar and desktop
                    if (w.title != L"Program Manager" && !w.title.empty()) {
                        is_game = true;
                    }
                }
            }
        }

        if (is_game) {
            WindowInfo game_window = w;
            game_window.is_game = true;
            game_windows.push_back(game_window);
        }
    }

    return game_windows;
}

bool WGCCapture::start_capture(int hwnd, int fps,
                                const std::optional<CaptureRegion>& region,
                                const std::string& format) {
    if (m_capturing) {
        stop_capture();
    }

    if (!m_device) {
        OutputDebugStringA("D3D device not initialized\n");
        return false;
    }

    m_target_hwnd = hwnd;
    m_fps = fps;
    m_format = format;

    if (region.has_value()) {
        m_region = region.value();
    } else {
        // Get window dimensions
        HWND target_hwnd = reinterpret_cast<HWND>(hwnd);
        RECT rect;
        if (!GetClientRect(target_hwnd, &rect)) {
            OutputDebugStringA("Failed to get window rect\n");
            return false;
        }

        m_region.x = 0;
        m_region.y = 0;
        m_region.width = rect.right - rect.left;
        m_region.height = rect.bottom - rect.top;
    }

    // Create capture item
    auto window_id = winrt::Windows::UI::WindowId(reinterpret_cast<HWND>(hwnd));
    auto capture_item = GraphicsCaptureItem::TryCreateFromWindowId(window_id);

    if (!capture_item) {
        OutputDebugStringA("Failed to create capture item from window\n");
        return false;
    }

    // Store capture item
    m_captureItem = capture_item;

    // Get capture size
    auto size = m_captureItem.Size();
    m_region.width = size.Width;
    m_region.height = size.Height;

    // Create frame pool with frame counter for polling
    m_framePool = Direct3D11CaptureFramePool::CreateFreeThreaded(
        m_d3dDevice,
        DirectXPixelFormat::B8G8R8A8UIntNormalized,
        2,  // buffer count
        size
    );

    if (!m_framePool) {
        OutputDebugStringA("Failed to create frame pool\n");
        return false;
    }

    // Set up frame callback using a lambda that captures this
    m_framePool.FrameArrived([this](Direct3D11CaptureFramePool const& sender,
                                    winrt::Windows::Foundation::IInspectable const& args) {
        on_frame_arrived(sender, args);
    });

    // Create and start capture session
    m_captureSession = m_framePool.CreateCaptureSession(m_captureItem);
    if (!m_captureSession) {
        OutputDebugStringA("Failed to create capture session\n");
        return false;
    }

    // Set capture properties
    m_captureSession.IsCursorCaptureEnabled(false);  // Hide cursor
    m_captureSession.IsMouseCursorCaptureEnabled(false);

    // Start capturing
    m_captureSession.StartCapture();

    m_capturing = true;

    return true;
}

void WGCCapture::on_frame_arrived(Direct3D11CaptureFramePool const& sender, winrt::Windows::Foundation::IInspectable const&) {
    auto frame = sender.TryGetNextFrame();
    if (!frame) {
        return;
    }

    auto surface = frame.Surface();
    if (!surface) {
        frame.Close();
        return;
    }

    // Get the D3D texture
    auto access = surface.as<IDirect3DDxgiInterfaceAccess>();
    ID3D11Texture2D* texture = nullptr;
    access->GetInterface(IID_PPV_ARGS(&texture));

    if (!texture) {
        frame.Close();
        return;
    }

    // Get texture description
    D3D11_TEXTURE2D_DESC desc;
    texture->GetDesc(&desc);

    // Copy to staging texture for CPU read
    ID3D11Texture2D* staging = nullptr;
    D3D11_TEXTURE2D_DESC staging_desc = desc;
    staging_desc.Usage = D3D11_USAGE_STAGING;
    staging_desc.BindFlags = 0;
    staging_desc.CPUAccessFlags = D3D11_CPU_ACCESS_READ;

    HRESULT hr = m_device->CreateTexture2D(&staging_desc, nullptr, &staging);
    if (FAILED(hr) || !staging) {
        texture->Release();
        frame.Close();
        return;
    }

    m_context->CopyResource(staging, texture);

    // Map the staging texture
    D3D11_MAPPED_SUBRESOURCE mapped;
    hr = m_context->Map(staging, 0, D3D11_MAP_READ, 0, &mapped);

    if (FAILED(hr)) {
        staging->Release();
        texture->Release();
        frame.Close();
        return;
    }

    // Copy to frame buffer
    size_t row_pitch = mapped.RowPitch;
    size_t width = desc.Width;
    size_t height = desc.Height;

    {
        std::lock_guard<std::mutex> lock(m_frame_mutex);
        m_frame_buffer.resize(width * height * 4);

        uint8_t* src = static_cast<uint8_t*>(mapped.pData);
        uint8_t* dst = m_frame_buffer.data();

        // Copy with row pitch adjustment
        for (size_t y = 0; y < height; y++) {
            memcpy(dst + y * width * 4, src + y * row_pitch, width * 4);
        }
    }

    m_context->Unmap(staging, 0);
    staging->Release();
    texture->Release();
    frame.Close();

    m_new_frame = true;
    m_frame_cv.notify_one();
}

py::array_t<uint8_t> WGCCapture::get_frame(int timeout_ms) {
    std::unique_lock<std::mutex> lock(m_frame_mutex);

    if (!m_frame_cv.wait_for(lock, std::chrono::milliseconds(timeout_ms),
                              [this] { return m_new_frame.load(); })) {
        // Timeout - return empty array
        return py::array_t<uint8_t>();
    }

    m_new_frame = false;

    // Create numpy array with the frame data
    std::vector<ssize_t> shape = { m_region.height, m_region.width, 4 };
    std::vector<ssize_t> strides = { static_cast<ssize_t>(m_region.width * 4), 4, 1 };

    py::array_t<uint8_t> result(shape);
    auto buf = result.request();
    memcpy(buf.ptr, m_frame_buffer.data(), m_frame_buffer.size());

    return result;
}

void WGCCapture::stop_capture() {
    if (!m_capturing) {
        return;
    }

    m_capturing = false;

    if (m_captureSession) {
        m_captureSession.Close();
        m_captureSession = nullptr;
    }

    if (m_framePool) {
        m_framePool.Close();
        m_framePool = nullptr;
    }
}

bool WGCCapture::is_capturing() const {
    return m_capturing.load();
}

py::array_t<uint8_t> WGCCapture::screenshot_monitor(int monitor_id, const std::string& format) {
    auto monitors = get_monitors();
    if (monitor_id < 0 || monitor_id >= static_cast<int>(monitors.size())) {
        return py::array_t<uint8_t>();
    }

    const auto& mon = monitors[monitor_id];

    // For monitor capture, we use GDI (GetDeviceCaps + CreateDC + BitBlt)
    // This is simpler than using WGC for screenshots

    HDC screen_dc = CreateDC(nullptr, mon.name.c_str(), nullptr, nullptr);
    if (!screen_dc) {
        return py::array_t<uint8_t>();
    }

    int width = mon.width;
    int height = mon.height;

    HDC mem_dc = CreateCompatibleDC(screen_dc);
    HBITMAP bitmap = CreateCompatibleBitmap(screen_dc, width, height);
    HBITMAP old_bitmap = SelectObject(mem_dc, bitmap);

    // BitBlt from screen to memory DC
    BitBlt(mem_dc, 0, 0, width, height, screen_dc, mon.x, mon.y, SRCCOPY);

    // Get bitmap info
    BITMAPINFO bmi = {};
    bmi.bmiHeader.biSize = sizeof(BITMAPINFOHEADER);
    bmi.bmiHeader.biWidth = width;
    bmi.bmiHeader.biHeight = -height;  // Top-down
    bmi.bmiHeader.biPlanes = 1;
    bmi.bmiHeader.biBitCount = 32;
    bmi.bmiHeader.biCompression = BI_RGB;

    std::vector<uint8_t> pixels(width * height * 4);

    GetDIBits(mem_dc, bitmap, 0, height, pixels.data(), &bmi, DIB_RGB_COLORS);

    // Cleanup
    SelectObject(mem_dc, old_bitmap);
    DeleteObject(bitmap);
    DeleteDC(mem_dc);
    DeleteDC(screen_dc);

    // Convert BGRA to RGBA if needed
    if (format == "rgba") {
        for (size_t i = 0; i < pixels.size(); i += 4) {
            std::swap(pixels[i], pixels[i + 2]);
        }
    }

    // Create numpy array
    std::vector<ssize_t> shape = { height, width, 4 };
    py::array_t<uint8_t> result(shape);
    auto buf = result.request();
    memcpy(buf.ptr, pixels.data(), pixels.size());

    return result;
}

py::array_t<uint8_t> WGCCapture::screenshot_window(int hwnd, const std::string& format) {
    HWND target_hwnd = reinterpret_cast<HWND>(hwnd);

    // Get window client area
    RECT rect;
    if (!GetClientRect(target_hwnd, &rect)) {
        return py::array_t<uint8_t>();
    }

    int width = rect.right - rect.left;
    int height = rect.bottom - rect.top;

    if (width <= 0 || height <= 0) {
        return py::array_t<uint8_t>();
    }

    // Get window DC
    HDC window_dc = GetDC(target_hwnd);
    if (!window_dc) {
        return py::array_t<uint8_t>();
    }

    HDC mem_dc = CreateCompatibleDC(window_dc);
    HBITMAP bitmap = CreateCompatibleBitmap(window_dc, width, height);
    HBITMAP old_bitmap = SelectObject(mem_dc, bitmap);

    // PrintWindow to capture the window content
    PrintWindow(target_hwnd, mem_dc, PW_CLIENTONLY);

    // Get bitmap data
    BITMAPINFO bmi = {};
    bmi.bmiHeader.biSize = sizeof(BITMAPINFOHEADER);
    bmi.bmiHeader.biWidth = width;
    bmi.bmiHeader.biHeight = -height;  // Top-down
    bmi.bmiHeader.biPlanes = 1;
    bmi.bmiHeader.biBitCount = 32;
    bmi.bmiHeader.biCompression = BI_RGB;

    std::vector<uint8_t> pixels(width * height * 4);

    GetDIBits(mem_dc, bitmap, 0, height, pixels.data(), &bmi, DIB_RGB_COLORS);

    // Cleanup
    SelectObject(mem_dc, old_bitmap);
    DeleteObject(bitmap);
    DeleteDC(mem_dc);
    ReleaseDC(target_hwnd, window_dc);

    // Convert BGRA to RGBA if needed
    if (format == "rgba") {
        for (size_t i = 0; i < pixels.size(); i += 4) {
            std::swap(pixels[i], pixels[i + 2]);
        }
    }

    // Create numpy array
    std::vector<ssize_t> shape = { height, width, 4 };
    py::array_t<uint8_t> result(shape);
    auto buf = result.request();
    memcpy(buf.ptr, pixels.data(), pixels.size());

    return result;
}

void WGCCapture::cleanup_capture() {
    stop_capture();

    if (m_context) {
        m_context->Release();
        m_context = nullptr;
    }

    if (m_device) {
        m_device->Release();
        m_device = nullptr;
    }
}

// Helper function to get monitor name (Windows 10+)
BOOL GetMonitorName(HMONITOR hMonitor, LPWSTR name, int name_size) {
    MONITORINFOEX mi{};
    mi.cb = sizeof(mi);

    if (!GetMonitorInfo(hMonitor, &mi)) {
        return FALSE;
    }

    // Try to get the display name from registry
    DISPLAY_DEVICE dd{};
    dd.cb = sizeof(dd);

    for (int i = 0; EnumDisplayDevices(nullptr, i, &dd, 0); i++) {
        if (dd.StateFlags & DISPLAY_DEVICE_ATTACHED_TO_DESKTOP) {
            DEVMODE dm{};
            dm.dmSize = sizeof(dm);
            if (EnumDisplaySettings(dd.DeviceName, ENUM_CURRENT_SETTINGS, &dm)) {
                if (dm.dmPosition.x == mi.rcMonitor.left &&
                    dm.dmPosition.y == mi.rcMonitor.top) {
                    wcscpy_s(name, name_size, dd.DeviceName);
                    return TRUE;
                }
            }
        }
    }

    // Fallback to device name from MONITORINFOEX
    wcscpy_s(name, name_size, mi.szDevice);
    return TRUE;
}

bool WGCCapture::capture_frame() {
    // This is handled by the frame callback
    return true;
}

bool WGCCapture::initialize_d3d_device() {
    // Already done in initialize_d3d()
    return m_device != nullptr;
}