from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from app.database.db import SessionLocal

from app.models.score import Score
from app.models.classroom import Classroom
from app.models.attempt import Attempt
from app.models.submission import Submission
from app.models.user import User

router = APIRouter()

class SubmitScoreRequest(BaseModel):
    user_id: int
    score: int


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/submit-score")
def submit_score(data: SubmitScoreRequest, db: Session = Depends(get_db)):
    # Fallback to the old global schema for backwards compatibility
    new_score = Score(user_id=data.user_id, score=data.score)

    db.add(new_score)
    db.commit()

    return {"message": "Score saved successfully"}


@router.get("/leaderboard/{class_code}")
def leaderboard(class_code: str, db: Session = Depends(get_db)):
    classroom = db.query(Classroom).filter(Classroom.class_code == class_code).first()
    if not classroom:
        return {"leaderboard": []}
        
    class_id = classroom.id
    
    # We want sum(score) per student_id from attempts (Quizzes) where class_id matches
    # We want sum(marks) per student_id from submissions (Assignments) where class_id matches
    
    attempts = db.query(Attempt).filter(Attempt.class_id == class_id).all()
    submissions = db.query(Submission).filter(Submission.class_id == class_id).all()
    
    # Dictionary to keep track of total sum per student {student_id: total_score}
    scores_dict = {}
    
    for att in attempts:
        sid = att.student_id
        if sid not in scores_dict:
            scores_dict[sid] = 0
            
        # In Quiz, we recorded raw answers correct. Multiplying by 10 to match leaderboard multiplier
        val = att.score if att.score else 0
        scores_dict[sid] += val * 10

    for sub in submissions:
        sid = sub.student_id
        if sid not in scores_dict:
            scores_dict[sid] = 0
        
        # In submissions, marks are given as integers 0-100 by the agent
        val = sub.marks if sub.marks else 0
        scores_dict[sid] += val

    # Sort descending
    sorted_scores = sorted(scores_dict.items(), key=lambda item: item[1], reverse=True)
    
    result = []
    for sid, total in sorted_scores:
        user = db.query(User).filter(User.id == sid).first()
        student_name = user.name if user else f"User {sid}"
        result.append({
            "student_id": sid,
            "student_name": student_name,
            "total_score": total
        })

    return {"leaderboard": result}