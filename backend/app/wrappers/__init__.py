# C++ Wrappers - Placeholder
# These will be implemented with pybind11 after C++ modules are built

class CaptureWrapper:
    """Placeholder for C++ capture wrapper"""

    def get_windows(self):
        return [
            {"hwnd": 0, "title": "Full Screen", "process_name": "System", "width": 1920, "height": 1080}
        ]

    def capture_frame(self, hwnd, quality):
        # Return mock frame
        return b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82'

    def start_capture(self, hwnd, fps):
        pass

    def stop_capture(self):
        pass


class TensorRTWrapper:
    """Placeholder for C++ TensorRT wrapper"""

    def load_engine(self, path):
        pass

    def infer(self, image_data):
        return []

    def get_binding_info(self):
        return {}


# TODO: Real implementation after C++ build
# from aimforge_core import CaptureWrapper, TensorRTInfer