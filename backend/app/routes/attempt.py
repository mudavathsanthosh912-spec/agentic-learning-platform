from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.attempt import Attempt
from app.dependencies import get_current_user

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- SAVE TEST RESULT ----------------
@router.post("/submit-test")
def submit_test(score: int, token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)

    attempt = Attempt(
        student_id=user.id,
        score=score
    )

    db.add(attempt)
    db.commit()

    return {"message": "Test recorded"}


# ---------------- VIEW PROGRESS ----------------
@router.get("/progress")
def get_progress(token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)

    attempts = db.query(Attempt).filter(
        Attempt.student_id == user.id
    ).all()

    return attempts