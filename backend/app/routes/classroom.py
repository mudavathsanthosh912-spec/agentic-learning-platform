from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.classroom import Classroom
from app.models.user import User
from app.dependencies import get_current_user

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/create-class")
def create_class(
    name: str,
    subject: str,
    token: str,   # ✅ use query instead of header
    db: Session = Depends(get_db)
):
    from app.dependencies import get_current_user

    # manually add Bearer
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors allowed")

    new_class = Classroom(
        name=name,
        subject=subject,
        created_by=user.id
    )

    db.add(new_class)
    db.commit()
    db.refresh(new_class)

    return {
        "message": "Class created",
        "class_code": new_class.class_code
    }


@router.get("/students")
def get_students(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    from app.models.enrollment import Enrollment
    from app.models.user import User

    students = db.query(User.name).join(
        Enrollment, Enrollment.user_id == User.id
    ).filter(
        Enrollment.class_id == classroom.id
    ).all()

    return [s[0] for s in students]