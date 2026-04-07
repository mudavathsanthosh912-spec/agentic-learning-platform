from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

from app.database.db import SessionLocal
from app.dependencies import get_current_user
from app.utils.extractor import extract_text_from_file

# Models
from app.models.classroom import Classroom
from app.models.quiz_data import StoredQuiz, StoredQuizQuestion
from app.models.score import Score
from app.models.attempt import Attempt
from app.models.user import User
from app.models.enrollment import Enrollment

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

# ---------------- GENERATE QUIZ (Ephemeral / Practice) ----------------
@router.post("/generate-quiz")
def generate_quiz(
    filename: str,
    token: str,
    class_code: str = "general",
    num_questions: int = 5,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    file_path = os.path.join(class_folder, filename)

    if not os.path.exists(file_path):
        old_path = os.path.join(UPLOAD_FOLDER, filename)
        if os.path.exists(old_path):
            file_path = old_path
        else:
            raise HTTPException(status_code=404, detail="File not found")

    text = extract_text_from_file(file_path)
    text = text[:15000]

    system_prompt = (
        f"You are an AI teaching assistant. Based on the provided class materials, generate EXACTLY {num_questions} multiple-choice questions "
        "that test conceptual understanding rather than simple memorization. "
        "Each question must have exactly 4 options labeled A, B, C, and D. "
        "Return EXACTLY a valid JSON array of objects without markdown block formatting. "
        "Example format:\n"
        "[\n"
        "  {\n"
        "    \"question\": \"What is the main driver of X?\",\n"
        "    \"options\": {\"A\": \"Option 1\", \"B\": \"Option 2\", \"C\": \"Option 3\", \"D\": \"Option 4\"},\n"
        "    \"correct_option\": \"C\",\n"
        "    \"answer\": \"Option 3\"\n"
        "  }\n"
        "]"
    )

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        response = model.generate_content(f"Materials Content:\n{text}")
        questions = json.loads(response.text)
    except Exception as e:
        print(f"Error generating quiz: {e}")
        questions = []

    return {"quiz": questions}


# ---------------- PUBLISH QUIZ (Professor Only) ----------------
@router.post("/publish")
def publish_quiz(
    class_code: str,
    title: str,
    filename: str,
    questions: list = Body(...),
    token: str = "",
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors can publish quizzes")

    classroom = db.query(Classroom).filter(Classroom.class_code == class_code).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Class not found")

    quiz = StoredQuiz(
        class_id=classroom.id,
        created_by=user.id,
        title=title,
        filename_reference=filename
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    for q in questions:
        db_q = StoredQuizQuestion(
            quiz_id=quiz.id,
            question=q.get("question"),
            options=json.dumps(q.get("options", {})),
            correct_option=q.get("correct_option"),
            rationale=q.get("answer", "")
        )
        db.add(db_q)
    db.commit()

    return {"message": "Quiz published successfully", "quiz_id": quiz.id}


# ---------------- LIST PUBLISHED QUIZZES ----------------
@router.get("/list/{class_code}")
def list_quizzes(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    classroom = db.query(Classroom).filter(Classroom.class_code == class_code).first()
    if not classroom:
        return {"quizzes": []}

    quizzes = db.query(StoredQuiz).filter(StoredQuiz.class_id == classroom.id).all()
    
    res = []
    for q in quizzes:
        res.append({
            "id": q.id,
            "title": q.title,
            "filename": q.filename_reference
        })
    return {"quizzes": res}


# ---------------- GET QUIZ QUESTIONS ----------------
@router.get("/{quiz_id}")
def get_quiz_questions(
    quiz_id: int,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    questions = db.query(StoredQuizQuestion).filter(StoredQuizQuestion.quiz_id == quiz_id).all()
    
    res = []
    for q in questions:
        res.append({
            "id": q.id,
            "question": q.question,
            "options": json.loads(q.options)
        })
    # Notice: correct_option is deliberately omitted so students can't inspect the frontend source
    return {"questions": res}


# ---------------- SUBMIT QUIZ EVALUATION ----------------
@router.post("/{quiz_id}/submit")
def submit_quiz(
    quiz_id: int,
    class_code: str,
    answers: dict = Body(...), # { "question_id": "A" }
    token: str = "",
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    if user.role.lower() != "student":
        raise HTTPException(status_code=403, detail="Only students can submit quiz scores")

    classroom = db.query(Classroom).filter(Classroom.class_code == class_code).first()

    questions = db.query(StoredQuizQuestion).filter(StoredQuizQuestion.quiz_id == quiz_id).all()
    
    score_earned = 0
    total = len(questions)

    for q in questions:
        student_ans = answers.get(str(q.id))
        if student_ans == q.correct_option:
            score_earned += 1

    # Base points awarded directly
    points = score_earned * 10 

    # Save to Leaderboard Score Table
    student_score = db.query(Score).filter(Score.user_id == user.id).first()
    if student_score:
        student_score.score += points
    else:
        new_score = Score(user_id=user.id, score=points)
        db.add(new_score)

    # Log Attempt if classroom exists
    if classroom:
        attempt = Attempt(student_id=user.id, class_id=classroom.id, score=score_earned, quiz_id=quiz_id)
        db.add(attempt)

    db.commit()

    return {
        "message": "Quiz evaluated",
        "score": score_earned,
        "total": total,
        "points_awarded": points
    }


# ---------------- GET QUIZ ATTEMPTS (Professor Only) ----------------
@router.get("/attempts/{quiz_id}")
def get_quiz_attempts(
    quiz_id: int,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors can view attempts")

    # verify quiz
    quiz = db.query(StoredQuiz).filter(StoredQuiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
        
    if quiz.created_by != user.id:
        raise HTTPException(status_code=403, detail="Not your quiz")

    # Get all students enrolled in the class
    class_id = quiz.class_id
    enrollments = db.query(Enrollment).filter(Enrollment.class_id == class_id).all()
    student_ids = [e.student_id for e in enrollments]
    
    if not student_ids:
        return {"attempts": []}
    
    # Get students
    students = db.query(User).filter(User.id.in_(student_ids), User.role == "student").all()
    
    # Get all attempts for this quiz
    attempts = db.query(Attempt).filter(Attempt.quiz_id == quiz_id).all()
    attempt_map = {a.student_id: a.score for a in attempts}
    
    # Cross reference
    results = []
    for s in students:
        if s.id in attempt_map:
            results.append({"student_id": s.id, "student_name": s.name, "status": "Submitted", "score": attempt_map[s.id]})
        else:
            results.append({"student_id": s.id, "student_name": s.name, "status": "Not Attempted", "score": None})
            
    return {"attempts": results}