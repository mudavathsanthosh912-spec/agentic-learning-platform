from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os
import google.generativeai as genai
from dotenv import load_dotenv

from app.database.db import SessionLocal
from app.models.chat import Chat
from app.dependencies import get_current_user
from app.models.attempt import Attempt
from pydantic import BaseModel
from app.utils.extractor import extract_text_from_file

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

UPLOAD_FOLDER = "app/uploads"


# ---------------- REQUEST MODEL ----------------
class ChatRequest(BaseModel):
    message: str


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- SIMPLE CHAT (ROLE-BASED AI) ----------------
@router.post("/")
def simple_chat(
    req: ChatRequest,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    # Contextual role prompt
    if user.role == "professor":
        system_prompt = "You are a highly helpful and concise assistant for a university professor. Suggest effective teaching methods when asked."
    else:
        # Check student progress to tailor explanation
        attempts = db.query(Attempt).filter(Attempt.student_id == user.id).all()
        avg_score = sum(a.score for a in attempts) / len(attempts) if attempts else 50
        
        if avg_score < 40:
            level = "extremely simply, step-by-step, like explaining to a beginner."
        elif avg_score < 70:
            level = "clearly and at an intermediate level."
        else:
            level = "at an advanced level, focusing on deep nuances."
            
        system_prompt = f"You are a helpful study assistant for a university student. Make sure to explain concepts {level}"

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt
        )
        response = model.generate_content(req.message)
        reply = response.text
    except Exception as e:
        reply = f"Error generating response: {str(e)}"

    # 🔥 SAVE CHAT
    chat = Chat(
        user_id=user.id,
        message=req.message,
        response=reply
    )

    db.add(chat)
    db.commit()

    return {"response": reply}


# ---------------- ASK AGENT (ADVANCED AI) ----------------
@router.post("/ask")
def ask_agent(
    filename: str,
    question: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    file_path = os.path.join(UPLOAD_FOLDER, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    text = extract_text_from_file(file_path)
    text = text[:15000]

    previous_chats = db.query(Chat).filter(
        Chat.user_id == user.id
    ).order_by(Chat.id.desc()).limit(5).all()
    
    # Check student progress
    attempts = db.query(Attempt).filter(Attempt.student_id == user.id).all()
    avg_score = sum(a.score for a in attempts) / len(attempts) if attempts else 50
    
    if avg_score < 40:
        level = "You must explain things in very simple, beginner-friendly terms."
    elif avg_score < 70:
        level = "Explain concepts clearly at an intermediate level."
    else:
        level = "Give advanced, in-depth explanations for a high-performing student."

    system_prompt = (
        f"You are an intelligent document-assistant tutor. Ground your answers in the provided file text.\n\n"
        f"PEDAGOGY INSTRUCTION: {level}\n\n"
        f"FILE CONTENT (use this to answer):\n{text}"
    )

    history = []
    # Add historical context for conversation continuity (oldest first)
    for c in reversed(previous_chats):
        history.append({"role": "user", "parts": [c.message]})
        history.append({"role": "model", "parts": [c.response]})

    try:
        model = genai.GenerativeModel(
            "gemini-2.5-flash",
            system_instruction=system_prompt
        )
        gemini_chat = model.start_chat(history=history)
        response = gemini_chat.send_message(question)
        final_answer = response.text
    except Exception as e:
        final_answer = f"Error generating answer: {str(e)}"

    chat = Chat(
        user_id=user.id,
        message=question,
        response=final_answer
    )

    db.add(chat)
    db.commit()

    return {"answer": final_answer}


# ---------------- CHAT HISTORY ----------------
@router.get("/history")
def get_history(
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    chats = db.query(Chat).filter(
        Chat.user_id == user.id
    ).all()

    return chats


# ---------------- DELETE CHAT HISTORY ----------------
@router.delete("/delete-history")
def delete_history(
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)

    db.query(Chat).filter(
        Chat.user_id == user.id
    ).delete()

    db.commit()

    return {"message": "Chat history deleted successfully"}