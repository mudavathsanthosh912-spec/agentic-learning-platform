from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.classroom import Classroom
from app.models.enrollment import Enrollment
from app.dependencies import get_current_user

router = APIRouter()


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- JOIN CLASS ----------------
@router.post("/join-class")
def join_class(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    # 🔹 Get logged-in user
    user = get_current_user(f"Bearer {token}", db)

    # 🔹 Find classroom
    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    # 🔹 Check if already joined
    existing = db.query(Enrollment).filter(
        Enrollment.user_id == user.id,
        Enrollment.class_id == classroom.id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Already joined this class")

    # 🔹 Create enrollment
    enrollment = Enrollment(
        user_id=user.id,
        class_id=classroom.id
    )

    db.add(enrollment)
    db.commit()

    return {
        "message": "Joined class successfully"
    }


# ---------------- GET MY CLASSES ----------------
@router.get("/my-classes")
def get_my_classes(
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if hasattr(user, "role") and user.role.lower() == "professor":
        # 🔹 Get classes created by the professor
        classes = db.query(Classroom).filter(
            Classroom.created_by == user.id
        ).all()
        return [{"id": c.id, "name": c.name, "subject": c.subject, "class_code": c.class_code} for c in classes]

    # 🔹 Get all enrollments of student
    enrollments = db.query(Enrollment).filter(
        Enrollment.user_id == user.id
    ).all()

    class_ids = [e.class_id for e in enrollments]

    # 🔹 Get class details
    classes = db.query(Classroom).filter(
        Classroom.id.in_(class_ids)
    ).all()

    return [{"id": c.id, "name": c.name, "subject": c.subject, "class_code": c.class_code} for c in classes]