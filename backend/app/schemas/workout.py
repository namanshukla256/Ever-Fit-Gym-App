from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Workout types enum-like list
WORKOUT_TYPES = ["Cardio", "Strength", "Flexibility", "HIIT", "Sports"]


# Base schema for Workout
class WorkoutBase(BaseModel):
    workout_type: str
    duration_minutes: int
    calories_burned: Optional[int] = None
    notes: Optional[str] = None


# Schema for creating a workout
class WorkoutCreate(WorkoutBase):
    date: Optional[datetime] = None


# Schema for updating a workout
class WorkoutUpdate(BaseModel):
    workout_type: Optional[str] = None
    duration_minutes: Optional[int] = None
    calories_burned: Optional[int] = None
    notes: Optional[str] = None
    date: Optional[datetime] = None


# Schema for workout response
class WorkoutResponse(WorkoutBase):
    id: int
    user_id: int
    date: datetime
    
    class Config:
        from_attributes = True


# Schema for workout statistics
class WorkoutStats(BaseModel):
    workout_type: str
    count: int
    total_duration: int
    total_calories: int
