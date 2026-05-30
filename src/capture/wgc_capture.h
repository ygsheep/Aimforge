#pragma once

#include <pybind11/pybind11.h>
#include <pybind11/numpy.h>
#include <pybind11/stl.h>

#include <windows.h>
#include <d3d11.h>

#include <vector>
#include <string>
#include <memory>
#include <atomic>
#include <mutex>
#include <condition_variable>
#include <optional>

// C++/WinRT forward declarations
namespace winrt {
    template<typename T> struct abi;
    template<typename T, typename... Args> T make(Args&&... args);
    namespace Windows::Graphics::Capture {
        struct GraphicsCaptureItem;
        struct Direct3D11CaptureFramePool;
        struct GraphicsCaptureSession;
    }
    namespace Windows::Graphics::DirectX::Direct3D11 {
        struct IDirect3DDxgiInterfaceAccess;
    }
    namespace Windows::UI {
        struct WindowId;
    }
    struct Windows::Foundation::IUnknown;
    struct Windows::Foundation::IInspectable;
}

namespace py = pybind11;

struct MonitorInfo {
    int id;
    std::wstring name;
    int width;
    int height;
    int x;
    int y;
};

struct WindowInfo {
    int hwnd;
    std::wstring title;
    std::wstring process_name;
    bool is_visible;
    bool is_game;
};

struct CaptureRegion {
    int x;
    int y;
    int width;
    int height;
};

class WGCCapture {
public:
    WGCCapture();
    ~WGCCapture();

    // Window enumeration
    std::vector<MonitorInfo> get_monitors();
    std::vector<WindowInfo> get_windows(bool visible_only = false,
                                         const std::wstring& process_name = L"");
    std::vector<WindowInfo> get_game_windows();

    // Screenshot (GDI fallback)
    py::array_t<uint8_t> screenshot_monitor(int monitor_id, const std::string& format = "rgba");
    py::array_t<uint8_t> screenshot_window(int hwnd, const std::string& format = "rgba");

    // Continuous capture (WGC)
    bool start_capture(int hwnd, int fps = 30,
                       const std::optional<CaptureRegion>& region = std::nullopt,
                       const std::string& format = "RGBA");
    py::array_t<uint8_t> get_frame(int timeout_ms = 1000);
    void stop_capture();
    bool is_capturing() const;

private:
    bool initialize_d3d();
    bool initialize_d3d_device();
    bool capture_frame();
    void cleanup_capture();

    // Frame arrived callback
    void on_frame_arrived(
        winrt::Windows::Graphics::Capture::Direct3D11CaptureFramePool const& sender,
        winrt::Windows::Foundation::IInspectable const& args
    );

    // DirectX resources
    ID3D11Device* m_device = nullptr;
    ID3D11DeviceContext* m_context = nullptr;
    winrt::Windows::Foundation::IUnknown m_d3dDevice;

    // WGC resources
    winrt::Windows::Graphics::Capture::GraphicsCaptureItem m_captureItem;
    winrt::Windows::Graphics::Capture::Direct3D11CaptureFramePool m_framePool;
    winrt::Windows::Graphics::Capture::GraphicsCaptureSession m_captureSession;

    // Capture state
    std::atomic<bool> m_capturing{false};
    int m_target_hwnd = 0;
    int m_fps = 30;
    CaptureRegion m_region{0, 0, 0, 0};
    std::string m_format = "RGBA";

    // Frame buffer
    std::mutex m_frame_mutex;
    std::condition_variable m_frame_cv;
    std::vector<uint8_t> m_frame_buffer;
    std::atomic<bool> m_new_frame{false};
};

// Helper function to get monitor name
BOOL GetMonitorName(HMONITOR hMonitor, LPWSTR name, int name_size);