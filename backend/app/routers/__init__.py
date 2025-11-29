# API routers
from .auth import router as auth_router
from .workouts import router as workouts_router
from .attendance import router as attendance_router
from .planner import router as planner_router
from .admin import router as admin_router

__all__ = [
    "auth_router",
    "workouts_router",
    "attendance_router",
    "planner_router",
    "admin_router",
]
