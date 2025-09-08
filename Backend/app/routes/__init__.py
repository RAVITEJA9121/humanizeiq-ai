from .auth_route import router as auth_router
from .google_auth_route import router as google_auth_router
from .ms_auth_route import router as ms_auth_router
from .file_router import router as file_router
from .folder_router import router as folder_router

__all__ = [
    "auth_router",
    "google_auth_router",
    "ms_auth_router",
    "file_router",
    "folder_router",
]