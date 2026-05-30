cmake_minimum_required(VERSION 3.18)
project(test_wgc)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(NOT CMAKE_BUILD_TYPE)
    set(CMAKE_BUILD_TYPE Release)
endif()

# Source files
set(SOURCES
    test_wgc.cpp
)

# Create executable
add_executable(test_wgc ${SOURCES})

# Windows version (1903+ for WGC)
target_compile_definitions(test_wgc PRIVATE
    _WIN32_WINNT=0x0A03
    WINVER=0x0A03
    NTDDI_VERSION=0x0A030000
    _SILENCE_EXPERIMENTAL_COROUTINE_DEPRECATION_WARNINGS
    __cplusplus_winrt
)

# Compiler options
target_compile_options(test_wgc PRIVATE
    /EHsc
    /W4
)

# Link libraries
target_link_libraries(test_wgc PRIVATE
    d3d11
    dxgi
    windowsapp
    kernel32
    user32
)

message(STATUS "test_wgc build configuration:")
message(STATUS "  Build type: ${CMAKE_BUILD_TYPE}")
message(STATUS "  C++ Standard: ${CMAKE_CXX_STANDARD}")