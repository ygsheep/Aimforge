"""
Pytest 配置文件 - 共享测试 fixtures 和配置
"""
import pytest
import sys
import os

# Get tests directory and add project root to path
tests_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
project_root = os.path.dirname(tests_dir)
sys.path.insert(0, project_root)


@pytest.fixture(scope="session")
def project_root_path():
    """Get project root directory"""
    return project_root