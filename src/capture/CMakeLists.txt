cmake_minimum_required(VERSION 3.18)
project(aimforge_capture)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(NOT CMAKE_BUILD_TYPE)
    set(CMAKE_BUILD_TYPE Release)
endif()

# Find packages - OpenCV is optional
find_package(OpenCV)
find_package(Python3 COMPONENTS Interpreter Development REQUIRED)
find_package(pybind11 CONFIG REQUIRED)

# Include directories
if(OpenCV_FOUND)
    include_directories(${OpenCV_INCLUDE_DIRS})
    message(STATUS "OpenCV found: ${OpenCV_VERSION}")
else()
    message(STATUS "OpenCV not found - using GDI for screenshots")
endif()

# Source files
set(SOURCES
    wgc_capture.cpp
    wrapper.cpp
)

# Header files (for IDE support)
set(HEADERS
    wgc_capture.h
)

# Create Python module
pybind11_add_module(aimforge_capture ${SOURCES})

# Link libraries
target_link_libraries(aimforge_capture PRIVATE
    dwmapi
    dxgi
    d3d11
    d3dcompiler
    gdi32
    user32
    kernel32
    ntdll
    windowsapp
)

# Add OpenCV if found
if(OpenCV_FOUND)
    target_link_libraries(aimforge_capture PRIVATE ${OpenCV_LIBS})
endif()

# Windows version (1903+ for WGC)
target_compile_definitions(aimforge_capture PRIVATE
    _WIN32_WINNT=0x0A03
    WINVER=0x0A03
    NTDDI_VERSION=0x0A030000
    _SILENCE_EXPERIMENTAL_COROUTINE_DEPRECATION_WARNINGS
    WINRT_NO_MAKE_DETECTION
)

# C++/WinRT settings
target_compile_options(aimforge_capture PRIVATE
    /EHsc
    /W4
)

install(TARGETS aimforge_capture
    LIBRARY DESTINATION ${Python3_SITEARCH}
)

message(STATUS "Python: ${Python3_VERSION}")
message(STATUS "pybind11: ${pybind11_VERSION}")
message(STATUS "Build type: ${CMAKE_BUILD_TYPE}")