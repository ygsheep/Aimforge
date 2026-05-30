import sys
from pathlib import Path
from loguru import logger
from app.core.config import settings


def setup_logger():
    """Setup application logger"""

    # Remove default handler
    logger.remove()

    # Console handler
    logger.add(
        sys.stdout,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
        level="DEBUG" if settings.debug else "INFO",
        colorize=True,
    )

    # File handler
    log_file = settings.logs_dir / "aimforge.log"
    logger.add(
        log_file,
        rotation="10 MB",
        retention="7 days",
        compression="zip",
        format="{time:YYYY-MM-DD HH:mm:ss} | {level: <8} | {name}:{function}:{line} - {message}",
        level="DEBUG",
    )

    return logger


# Export logger instance
log = setup_logger()


def get_logger(name: str):
    """Get a logger with custom name"""
    return logger.bind(name=name)