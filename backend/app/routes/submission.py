from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

from app.database.db import SessionLocal
from app.models.submission import Submission
from app.models.classroom import Classroom
from app.dependencies import get_current_user
from app.models.notification import Notification
from app.models.score import Score
from app.utils.extractor import extract_text_from_file

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

# 📁 Folder for submissions
UPLOAD_FOLDER = "app/submissions"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- STUDENT: SUBMIT ----------------
@router.post("/submit")
def submit_assignment(
    class_code: str,
    file: UploadFile = File(...),
    token: str = "",
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "student":
        raise HTTPException(status_code=403, detail="Only students can submit")

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    file_path = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_path, "wb") as f:
        f.write(file.file.read())

    submission = Submission(
        student_id=user.id,
        class_id=classroom.id,
        filename=file.filename
    )

    db.add(submission)
    db.commit()

    # 🔔 CREATE NOTIFICATION
    notification = Notification(
        user_id=user.id,
        message=f"Assignment '{file.filename}' submitted",
        class_code=class_code
    )

    db.add(notification)
    db.commit()

    return {"message": "Assignment submitted successfully"}


# ---------------- PROFESSOR: VIEW ----------------
@router.get("/view-submissions")
def view_submissions(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors allowed")

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    submissions = db.query(Submission).filter(
        Submission.class_id == classroom.id
    ).all()

    return submissions


@router.post("/evaluate")
def evaluate_submission(
    submission_id: int,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors allowed")

    submission = db.query(Submission).filter(
        Submission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    # 🔥 Real Agent Evaluation
    file_path = os.path.join(UPLOAD_FOLDER, submission.filename)
    if os.path.exists(file_path):
        text = extract_text_from_file(file_path)
        text = text[:10000]
    else:
        text = "File content missing."

    system_prompt = (
        "You are an AI teaching assistant grading a university student's submission. "
        "Review the text of the submission and provide a qualitative written feedback and a numerical mark between 0 and 100. "
        "Return EXACTLY a valid JSON object with two keys: 'marks' (an integer) and 'feedback' (a string). "
        "Example: {\"marks\": 85, \"feedback\": \"Good structured code, but misses edge cases.\"}"
    )

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        response = model.generate_content(f"Submission Content:\n{text}")
        ai_response = response.text
        parsed = json.loads(ai_response)
        
        agent_score = int(parsed.get('marks', 50))
        agent_feedback = parsed.get('feedback', "Feedback parsing issue.")
    except Exception as e:
        agent_score = 50
        agent_feedback = f"Error evaluating submission: {str(e)}"

    submission.marks = agent_score
    submission.feedback = agent_feedback

    # 🏆 Add evaluated grade directly to Unified Leaderboard
    student_score = db.query(Score).filter(Score.user_id == submission.student_id).first()
    if student_score:
        student_score.score += agent_score
    else:
        new_score = Score(user_id=submission.student_id, score=agent_score)
        db.add(new_score)

    db.commit()

    return {
        "message": "Agent evaluation completed successfully and Leaderboard Updated", 
        "marks": agent_score, 
        "feedback": agent_feedback
    }