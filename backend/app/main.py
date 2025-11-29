from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .config import settings
from .routers import (
    auth_router,
    workouts_router,
    attendance_router,
    planner_router,
    admin_router,
)
from .models.user import User
from .utils.auth import get_password_hash

# Create database tables
Base.metadata.create_all(bind=engine)


# Create default admin user
def create_default_admin():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@everfit.com").first()
        if not admin:
            admin = User(
                email="admin@everfit.com",
                password_hash=get_password_hash("admin123"),
                name="Admin",
                is_admin=True,
            )
            db.add(admin)
            db.commit()
            print("Default admin created: admin@everfit.com / admin123")
    finally:
        db.close()


create_default_admin()

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="API for Ever Fit Gym - Workout Tracking & Management",
    version="1.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(workouts_router)
app.include_router(attendance_router)
app.include_router(planner_router)
app.include_router(admin_router)


@app.get("/")
def root():
    return {"message": "Welcome to Ever Fit Gym API", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
