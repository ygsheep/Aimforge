cmake_minimum_required(VERSION 3.18)
project(AimForgeCore)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Build type
if(NOT CMAKE_BUILD_TYPE)
    set(CMAKE_BUILD_TYPE Release)
endif()

# Find packages (CUDA optional)
find_package(OpenCV REQUIRED)
find_package(Python3 COMPONENTS Interpreter Development REQUIRED)
find_package(pybind11 CONFIG REQUIRED)

# CUDA is optional - try to find, but don't fail if not available
find_package(CUDA)
if(CUDA_FOUND)
    message(STATUS "CUDA found: ${CUDA_VERSION}")
endif()

# Add subdirectories
add_subdirectory(capture)
add_subdirectory(capture/test_wgc)

# Print config
message(STATUS "OpenCV: ${OpenCV_VERSION}")
message(STATUS "Python: ${Python3_VERSION}")
message(STATUS "pybind11: ${pybind11_VERSION}")