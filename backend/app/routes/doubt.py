from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.doubt import Doubt
from app.models.classroom import Classroom
from app.dependencies import get_current_user

router = APIRouter()


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- STUDENT: ASK DOUBT ----------------
@router.post("/ask-doubt")
def ask_doubt(
    class_code: str,
    question: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "student":
        raise HTTPException(status_code=403, detail="Only students can ask doubts")

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    doubt = Doubt(
        student_id=user.id,
        class_id=classroom.id,
        question=question
    )

    db.add(doubt)
    db.commit()

    return {"message": "Doubt submitted successfully"}


@router.get("/my-doubts")
def my_doubts(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "student":
        raise HTTPException(status_code=403, detail="Only students can view their doubts here")

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    doubts = db.query(Doubt).filter(
        Doubt.class_id == classroom.id,
        Doubt.student_id == user.id
    ).all()

    return doubts


# ---------------- PROFESSOR: VIEW DOUBTS ----------------
@router.get("/view-doubts")
def view_doubts(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors can view doubts")

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    doubts = db.query(Doubt).filter(
        Doubt.class_id == classroom.id
    ).all()

    return doubts


# ---------------- PROFESSOR: ANSWER DOUBT ----------------
@router.post("/answer-doubt")
def answer_doubt(
    doubt_id: int,
    answer: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors can answer doubts")

    doubt = db.query(Doubt).filter(Doubt.id == doubt_id).first()

    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found")

    doubt.answer = answer
    db.commit()

    return {"message": "Answer submitted successfully"}