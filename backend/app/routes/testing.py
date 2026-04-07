from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

from app.database.db import SessionLocal
from app.models.test import Test
from app.models.score import Score
from app.dependencies import get_current_user
from app.utils.extractor import extract_text_from_file

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

UPLOAD_FOLDER = "app/test_uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/upload-test")
def upload_test(
    file: UploadFile = File(...),
    token: str = "",
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    file_path = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_path, "wb") as f:
        f.write(file.file.read())

    # Extract text to grade
    text = extract_text_from_file(file_path)
    text = text[:8000]

    system_prompt = (
        "You are a strict but fair AI grader for university tests. "
        "Review the provided submission textbook/code/text and assign an intellectual grading score between 0 and 100 based on understanding, clarity, and correctness. "
        "Return your answer EXACTLY as a valid JSON object with a single key 'score' and an integer value. Example: {\"score\": 85}. "
        "Do not output markdown code blocks. Just the raw JSON format."
    )

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        response = model.generate_content(f"Submission text:\n{text}")
        ai_response = response.text
        # Parse JSON
        parsed = json.loads(ai_response)
        score = int(parsed.get('score', 50))
    except (Exception, ValueError):
        score = 50

    test = Test(
        student_id=user.id,
        filename=file.filename,
        score=score
    )

    db.add(test)
    
    # Update Leaderboard Score
    existing_score = db.query(Score).filter(Score.user_id == user.id).first()
    if existing_score:
        existing_score.score += score
    else:
        new_score = Score(user_id=user.id, score=score)
        db.add(new_score)

    db.commit()

    return {"message": "Test evaluated and uploaded to Leaderboard", "score": score}


@router.get("/progress")
def progress(token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)

    tests = db.query(Test).filter(
        Test.student_id == user.id
    ).all()

    return tests