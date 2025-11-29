from sqlalchemy import Column, Integer, String, Date, Boolean, ForeignKey, Text
from sqlalchemy.orm import relationship
from ..database import Base


class Plan(Base):
    __tablename__ = "plans"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    scheduled_date = Column(Date, nullable=False)
    workout_type = Column(String, nullable=False)  # Cardio, Strength, Flexibility, HIIT, Sports
    is_completed = Column(Boolean, default=False)
    
    # Relationship
    user = relationship("User", back_populates="plans")
