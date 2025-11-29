from pydantic import BaseModel
from datetime import date
from typing import Optional


# Base schema for Plan
class PlanBase(BaseModel):
    title: str
    description: Optional[str] = None
    scheduled_date: date
    workout_type: str


# Schema for creating a plan
class PlanCreate(PlanBase):
    pass


# Schema for updating a plan
class PlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    scheduled_date: Optional[date] = None
    workout_type: Optional[str] = None
    is_completed: Optional[bool] = None


# Schema for plan response
class PlanResponse(PlanBase):
    id: int
    user_id: int
    is_completed: bool
    
    class Config:
        from_attributes = True
