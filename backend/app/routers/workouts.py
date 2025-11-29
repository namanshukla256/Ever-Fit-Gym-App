from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime
from ..database import get_db
from ..models.user import User
from ..models.workout import Workout
from ..schemas.workout import (
    WorkoutCreate,
    WorkoutUpdate,
    WorkoutResponse,
    WorkoutStats,
    WORKOUT_TYPES,
)
from ..utils.auth import get_current_user

router = APIRouter(prefix="/api/workouts", tags=["Workouts"])


@router.get("", response_model=List[WorkoutResponse])
def get_workouts(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all workouts for current user"""
    workouts = (
        db.query(Workout)
        .filter(Workout.user_id == current_user.id)
        .order_by(Workout.date.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return workouts


@router.post("", response_model=WorkoutResponse, status_code=status.HTTP_201_CREATED)
def create_workout(
    workout_data: WorkoutCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Log a new workout"""
    # Validate workout type
    if workout_data.workout_type not in WORKOUT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid workout type. Must be one of: {WORKOUT_TYPES}",
        )

    new_workout = Workout(
        user_id=current_user.id,
        workout_type=workout_data.workout_type,
        duration_minutes=workout_data.duration_minutes,
        calories_burned=workout_data.calories_burned,
        notes=workout_data.notes,
        date=workout_data.date or datetime.utcnow(),
    )

    db.add(new_workout)
    db.commit()
    db.refresh(new_workout)

    return new_workout


@router.get("/stats", response_model=List[WorkoutStats])
def get_workout_stats(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Get workout statistics by type for charts"""
    stats = (
        db.query(
            Workout.workout_type,
            func.count(Workout.id).label("count"),
            func.sum(Workout.duration_minutes).label("total_duration"),
            func.coalesce(func.sum(Workout.calories_burned), 0).label("total_calories"),
        )
        .filter(Workout.user_id == current_user.id)
        .group_by(Workout.workout_type)
        .all()
    )

    return [
        WorkoutStats(
            workout_type=stat.workout_type,
            count=stat.count,
            total_duration=stat.total_duration or 0,
            total_calories=stat.total_calories or 0,
        )
        for stat in stats
    ]


@router.get("/{workout_id}", response_model=WorkoutResponse)
def get_workout(
    workout_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific workout"""
    workout = (
        db.query(Workout)
        .filter(Workout.id == workout_id, Workout.user_id == current_user.id)
        .first()
    )

    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Workout not found"
        )

    return workout


@router.put("/{workout_id}", response_model=WorkoutResponse)
def update_workout(
    workout_id: int,
    workout_data: WorkoutUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a workout"""
    workout = (
        db.query(Workout)
        .filter(Workout.id == workout_id, Workout.user_id == current_user.id)
        .first()
    )

    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Workout not found"
        )

    # Validate workout type if provided
    if workout_data.workout_type and workout_data.workout_type not in WORKOUT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid workout type. Must be one of: {WORKOUT_TYPES}",
        )

    # Update fields
    update_data = workout_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(workout, field, value)

    db.commit()
    db.refresh(workout)

    return workout


@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workout(
    workout_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a workout"""
    workout = (
        db.query(Workout)
        .filter(Workout.id == workout_id, Workout.user_id == current_user.id)
        .first()
    )

    if not workout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Workout not found"
        )

    db.delete(workout)
    db.commit()

    return None
