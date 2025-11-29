from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from ..database import get_db
from ..models.user import User
from ..models.workout import Workout
from ..models.attendance import Attendance
from ..models.plan import Plan
from ..schemas.user import UserResponse, UserWithStats
from ..utils.auth import get_current_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    """Dependency to ensure user is admin"""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required"
        )
    return current_user


@router.get("/users", response_model=List[UserWithStats])
def get_all_users(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    """Get all users with their stats (admin only)"""
    users = db.query(User).all()

    users_with_stats = []
    for user in users:
        workout_count = (
            db.query(func.count(Workout.id)).filter(Workout.user_id == user.id).scalar()
        )
        attendance_count = (
            db.query(func.count(Attendance.id))
            .filter(Attendance.user_id == user.id)
            .scalar()
        )
        plan_count = (
            db.query(func.count(Plan.id)).filter(Plan.user_id == user.id).scalar()
        )

        users_with_stats.append(
            UserWithStats(
                id=user.id,
                email=user.email,
                name=user.name,
                is_admin=user.is_admin,
                created_at=user.created_at,
                total_workouts=workout_count,
                total_attendance=attendance_count,
                total_plans=plan_count,
            )
        )

    return users_with_stats


@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db), admin: User = Depends(get_admin_user)
):
    """Get overall gym stats (admin only)"""
    total_users = db.query(func.count(User.id)).scalar()
    total_workouts = db.query(func.count(Workout.id)).scalar()
    total_attendance = db.query(func.count(Attendance.id)).scalar()
    total_plans = db.query(func.count(Plan.id)).scalar()

    # Workouts by type across all users
    workouts_by_type = (
        db.query(Workout.workout_type, func.count(Workout.id))
        .group_by(Workout.workout_type)
        .all()
    )

    return {
        "total_users": total_users,
        "total_workouts": total_workouts,
        "total_attendance": total_attendance,
        "total_plans": total_plans,
        "workouts_by_type": {wt: count for wt, count in workouts_by_type},
    }


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)
):
    """Delete a user (admin only)"""
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete yourself"
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    db.delete(user)
    db.commit()

    return {"message": f"User {user.email} deleted successfully"}


@router.patch("/users/{user_id}/toggle-admin")
def toggle_admin(
    user_id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)
):
    """Toggle admin status for a user (admin only)"""
    if user_id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot change your own admin status",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    user.is_admin = not user.is_admin
    db.commit()
    db.refresh(user)

    return {"message": f"User {user.email} admin status: {user.is_admin}"}
