from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os
from PyPDF2 import PdfReader

from app.database.db import SessionLocal
from app.dependencies import get_current_user
from app.models.notification import Notification   # ✅ NEW

router = APIRouter()

# 📁 Folder to store PDFs
UPLOAD_FOLDER = "app/uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- UPLOAD PDF ----------------
@router.post("/upload-pdf")
def upload_pdf(
    class_code: str = "general",
    file: UploadFile = File(...),
    token: str = "",
    db: Session = Depends(get_db)
):
    # 🔐 Auth check
    user = get_current_user(f"Bearer {token}", db)

    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF allowed")

    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    os.makedirs(class_folder, exist_ok=True)
    file_path = os.path.join(class_folder, file.filename)

    try:
        with open(file_path, "wb") as f:
            f.write(file.file.read())
    except:
        raise HTTPException(status_code=500, detail="File save failed")

    # 🔔 CREATE NOTIFICATION (NEW)
    notification = Notification(
        user_id=user.id,
        message=f"PDF '{file.filename}' uploaded successfully"
    )

    db.add(notification)
    db.commit()

    return {
        "message": "PDF uploaded successfully",
        "filename": file.filename
    }


# ---------------- LIST & DOWNLOAD PDF ----------------
@router.get("/list/{class_code}")
def list_pdfs(
    class_code: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    
    if not os.path.exists(class_folder):
        return {"files": []}
        
    files = [f for f in os.listdir(class_folder) if os.path.isfile(os.path.join(class_folder, f))]
    return {"files": files}

@router.get("/download/{class_code}/{filename}")
def download_pdf(
    class_code: str,
    filename: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    file_path = os.path.join(class_folder, filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
        
    return FileResponse(path=file_path, filename=filename, media_type='application/pdf')


# ---------------- ASK QUESTION (SMART SEARCH) ----------------
@router.post("/ask")
def ask_question(
    filename: str,
    question: str,
    class_code: str = "general",
    token: str = "",
    db: Session = Depends(get_db)
):
    # 🔐 Auth check
    user = get_current_user(f"Bearer {token}", db)

    class_folder = os.path.join(UPLOAD_FOLDER, class_code)
    file_path = os.path.join(class_folder, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    # 🔹 Read PDF
    try:
        reader = PdfReader(file_path)
    except:
        raise HTTPException(status_code=500, detail="Error reading PDF")

    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + " "

    # 🔥 LIMIT TEXT (performance)
    text = text[:5000]

    if not text.strip():
        return {"answer": "No readable text found in PDF"}

    # 🔥 Smart search logic
    sentences = text.split(".")
    question_words = question.lower().split()

    best_match = ""

    for sentence in sentences:
        score = 0
        for word in question_words:
            if word in sentence.lower():
                score += 1

        if score >= 2:
            best_match = sentence
            break

    if best_match:
        return {
            "answer": best_match.strip()
        }
    else:
        return {
            "answer": "Answer not found in document"
        }