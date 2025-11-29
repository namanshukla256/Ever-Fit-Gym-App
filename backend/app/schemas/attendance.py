from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# Schema for punch in response
class AttendanceBase(BaseModel):
    punch_in: datetime
    punch_out: Optional[datetime] = None


# Schema for attendance response
class AttendanceResponse(AttendanceBase):
    id: int
    user_id: int
    duration_minutes: Optional[int] = None
    
    class Config:
        from_attributes = True


# Schema for today's attendance status
class AttendanceStatus(BaseModel):
    is_punched_in: bool
    current_session: Optional[AttendanceResponse] = None
