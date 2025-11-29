from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, date
from ..database import get_db
from ..models.user import User
from ..models.attendance import Attendance
from ..schemas.attendance import AttendanceResponse, AttendanceStatus
from ..utils.auth import get_current_user

router = APIRouter(prefix="/api/attendance", tags=["Attendance"])


@router.get("", response_model=List[AttendanceResponse])
def get_attendance_history(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get attendance history for current user"""
    attendances = (
        db.query(Attendance)
        .filter(Attendance.user_id == current_user.id)
        .order_by(Attendance.punch_in.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    # Calculate duration for each attendance
    result = []
    for att in attendances:
        att_dict = {
            "id": att.id,
            "user_id": att.user_id,
            "punch_in": att.punch_in,
            "punch_out": att.punch_out,
            "duration_minutes": att.duration_minutes,
        }
        result.append(AttendanceResponse(**att_dict))

    return result


@router.get("/today", response_model=AttendanceStatus)
def get_today_status(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Get today's attendance status"""
    today = date.today()

    # Find today's attendance (punched in but not out)
    current_session = (
        db.query(Attendance)
        .filter(Attendance.user_id == current_user.id, Attendance.punch_out.is_(None))
        .first()
    )

    if current_session:
        session_response = AttendanceResponse(
            id=current_session.id,
            user_id=current_session.user_id,
            punch_in=current_session.punch_in,
            punch_out=current_session.punch_out,
            duration_minutes=current_session.duration_minutes,
        )
        return AttendanceStatus(is_punched_in=True, current_session=session_response)

    return AttendanceStatus(is_punched_in=False, current_session=None)


@router.post(
    "/punch-in", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED
)
def punch_in(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Record punch in time"""
    # Check if already punched in
    existing = (
        db.query(Attendance)
        .filter(Attendance.user_id == current_user.id, Attendance.punch_out.is_(None))
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already punched in. Please punch out first.",
        )

    new_attendance = Attendance(user_id=current_user.id, punch_in=datetime.utcnow())

    db.add(new_attendance)
    db.commit()
    db.refresh(new_attendance)

    return AttendanceResponse(
        id=new_attendance.id,
        user_id=new_attendance.user_id,
        punch_in=new_attendance.punch_in,
        punch_out=new_attendance.punch_out,
        duration_minutes=new_attendance.duration_minutes,
    )


@router.post("/punch-out", response_model=AttendanceResponse)
def punch_out(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Record punch out time"""
    # Find active punch in
    attendance = (
        db.query(Attendance)
        .filter(Attendance.user_id == current_user.id, Attendance.punch_out.is_(None))
        .first()
    )

    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not punched in. Please punch in first.",
        )

    attendance.punch_out = datetime.utcnow()
    db.commit()
    db.refresh(attendance)

    return AttendanceResponse(
        id=attendance.id,
        user_id=attendance.user_id,
        punch_in=attendance.punch_in,
        punch_out=attendance.punch_out,
        duration_minutes=attendance.duration_minutes,
    )
