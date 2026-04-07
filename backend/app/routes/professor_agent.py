from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import google.generativeai as genai
from dotenv import load_dotenv

from app.database.db import SessionLocal
from app.dependencies import get_current_user
from app.models.classroom import Classroom
from app.models.survey import Survey
from app.utils.extractor import extract_text_from_file

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

UPLOAD_FOLDER = "app/uploads"


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/assist")
def professor_agent(
    class_code: str,
    question: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    if user.role != "professor":
        return {"error": "Only professors allowed"}

    classroom = db.query(Classroom).filter(
        Classroom.class_code == class_code
    ).first()

    if not classroom:
        return {"error": "Classroom not found"}

    # Fetch teaching style
    survey = db.query(Survey).filter(Survey.professor_id == user.id).first()
    teaching_style = survey.teaching_style if survey else "Adaptive and engaging"

    # 🔥 Collect materials context using the robust extractor
    context = ""
    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    if os.path.exists(class_folder):
        for filename in os.listdir(class_folder):
            file_path = os.path.join(class_folder, filename)
            if os.path.isfile(file_path):
                # Extract using the new utility
                extracted = extract_text_from_file(file_path)
                if extracted:
                    context += f"\n--- Material: {filename} ---\n{extracted}\n"

    # Limiting context size for prompt
    context = context[:15000]

    system_prompt = (
        f"You are an AI pedagogical assistant for a professor. "
        f"The professor's reported teaching style/preferences: {teaching_style}. "
        f"Your goal is to help the professor by generating conceptual questions, designing lesson plans, or recommending strategies based on their materials.\n\n"
        f"CLASSROOM MATERIALS CONTEXT:\n{context}\n\n"
        f"Provide your answer in a clear, structured format. Do NOT simply answer the question as if you were a student; you are advising the professor."
    )

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt
        )
        response = model.generate_content(question)
        ai_response = response.text
    except Exception as e:
        ai_response = f"Failed to generate AI response: {str(e)}"

    return {"response": ai_response}