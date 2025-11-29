from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date, timedelta
from ..database import get_db
from ..models.user import User
from ..models.plan import Plan
from ..schemas.plan import PlanCreate, PlanUpdate, PlanResponse
from ..schemas.workout import WORKOUT_TYPES
from ..utils.auth import get_current_user

router = APIRouter(prefix="/api/plans", tags=["Planner"])


@router.get("", response_model=List[PlanResponse])
def get_plans(
    start_date: date = None,
    end_date: date = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all plans for current user, optionally filtered by date range"""
    query = db.query(Plan).filter(Plan.user_id == current_user.id)

    # Default to current week if no dates provided
    if start_date:
        query = query.filter(Plan.scheduled_date >= start_date)
    if end_date:
        query = query.filter(Plan.scheduled_date <= end_date)

    plans = query.order_by(Plan.scheduled_date.asc()).all()
    return plans


@router.post("", response_model=PlanResponse, status_code=status.HTTP_201_CREATED)
def create_plan(
    plan_data: PlanCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new workout plan"""
    # Validate workout type
    if plan_data.workout_type not in WORKOUT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid workout type. Must be one of: {WORKOUT_TYPES}",
        )

    new_plan = Plan(
        user_id=current_user.id,
        title=plan_data.title,
        description=plan_data.description,
        scheduled_date=plan_data.scheduled_date,
        workout_type=plan_data.workout_type,
        is_completed=False,
    )

    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    return new_plan


@router.get("/{plan_id}", response_model=PlanResponse)
def get_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific plan"""
    plan = (
        db.query(Plan)
        .filter(Plan.id == plan_id, Plan.user_id == current_user.id)
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found"
        )

    return plan


@router.put("/{plan_id}", response_model=PlanResponse)
def update_plan(
    plan_id: int,
    plan_data: PlanUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a plan"""
    plan = (
        db.query(Plan)
        .filter(Plan.id == plan_id, Plan.user_id == current_user.id)
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found"
        )

    # Validate workout type if provided
    if plan_data.workout_type and plan_data.workout_type not in WORKOUT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid workout type. Must be one of: {WORKOUT_TYPES}",
        )

    # Update fields
    update_data = plan_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(plan, field, value)

    db.commit()
    db.refresh(plan)

    return plan


@router.patch("/{plan_id}/complete", response_model=PlanResponse)
def complete_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Mark a plan as completed"""
    plan = (
        db.query(Plan)
        .filter(Plan.id == plan_id, Plan.user_id == current_user.id)
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found"
        )

    plan.is_completed = True
    db.commit()
    db.refresh(plan)

    return plan


@router.delete("/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_plan(
    plan_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a plan"""
    plan = (
        db.query(Plan)
        .filter(Plan.id == plan_id, Plan.user_id == current_user.id)
        .first()
    )

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Plan not found"
        )

    db.delete(plan)
    db.commit()

    return None
