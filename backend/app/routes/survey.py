from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.survey import Survey
from app.dependencies import get_current_user

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def check_survey(token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)
    survey = db.query(Survey).filter(Survey.professor_id == user.id).first()
    if survey:
        return {"completed": True, "style": survey.teaching_style}
    return {"completed": False}

@router.post("/")
def submit_survey(style: str, token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)

    existing = db.query(Survey).filter(Survey.professor_id == user.id).first()
    if existing:
        existing.teaching_style = style
    else:
        survey = Survey(
            professor_id=user.id,
            teaching_style=style
        )
        db.add(survey)

    db.commit()
    return {"message": "Survey saved"}