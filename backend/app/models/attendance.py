from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base


class Attendance(Base):
    __tablename__ = "attendances"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    punch_in = Column(DateTime, default=datetime.utcnow, nullable=False)
    punch_out = Column(DateTime, nullable=True)
    
    # Relationship
    user = relationship("User", back_populates="attendances")
    
    @property
    def duration_minutes(self):
        """Calculate duration in minutes if punched out"""
        if self.punch_out:
            delta = self.punch_out - self.punch_in
            return int(delta.total_seconds() / 60)
        return None
