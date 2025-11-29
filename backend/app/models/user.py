from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    workouts = relationship(
        "Workout", back_populates="user", cascade="all, delete-orphan"
    )
    attendances = relationship(
        "Attendance", back_populates="user", cascade="all, delete-orphan"
    )
    plans = relationship("Plan", back_populates="user", cascade="all, delete-orphan")
