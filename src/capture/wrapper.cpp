#include "wgc_capture.h"
#include <pybind11/pybind11.h>
#include <pybind11/numpy.h>
#include <pybind11/stl.h>
#include <pybind11/optional.h>

namespace py = pybind11;

PYBIND11_MODULE(aimforge_capture, m) {
    m.doc() = "AimForge Windows Graphics Capture module";

    // Version
    m.attr("__version__") = "0.1.0";

    // Capture class
    py::class_<WGCCapture>(m, "Capture")
        .def(py::init<>())
        .def("get_monitors", &WGCCapture::get_monitors,
             "Get list of available monitors")
        .def("get_windows", &WGCCapture::get_windows,
             py::arg("visible_only") = false,
             py::arg("process_name") = L"",
             "Get list of windows")
        .def("get_game_windows", &WGCCapture::get_game_windows,
             "Get list of game windows (DirectX/OpenGL)")
        .def("screenshot_monitor", &WGCCapture::screenshot_monitor,
             py::arg("monitor_id"),
             py::arg("format") = "rgba",
             "Take screenshot of a monitor")
        .def("screenshot_window", &WGCCapture::screenshot_window,
             py::arg("hwnd"),
             py::arg("format") = "rgba",
             "Take screenshot of a window")
        .def("start_capture", &WGCCapture::start_capture,
             py::arg("hwnd"),
             py::arg("fps") = 30,
             py::arg("region") = py::none(),
             py::arg("format") = "RGBA",
             "Start continuous capture of a window")
        .def("get_frame", &WGCCapture::get_frame,
             py::arg("timeout_ms") = 1000,
             "Get next frame from capture")
        .def("stop_capture", &WGCCapture::stop_capture,
             "Stop the current capture")
        .def("is_capturing", &WGCCapture::is_capturing,
             "Check if currently capturing");
}