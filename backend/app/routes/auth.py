from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database.db import SessionLocal
from app.models.user import User
from app.utils.security import hash_password, verify_password
from app.utils.auth import create_access_token

router = APIRouter()


# ---------------- SCHEMA ----------------
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str            # student / professor
    student_id: str


class LoginRequest(BaseModel):
    identifier: str      # student_id OR email
    password: str


# ---------------- DB ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- REGISTER ----------------
@router.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(User.email == data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    existing_id = db.query(User).filter(User.student_id == data.student_id).first()
    if existing_id:
        raise HTTPException(status_code=400, detail="Student ID already exists")

    hashed_pwd = hash_password(data.password)

    user = User(
        name=data.name,
        email=data.email,
        password=hashed_pwd,
        role=data.role,
        student_id=data.student_id
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "student_id": user.student_id,
            "role": user.role
        }
    }


# ---------------- LOGIN ----------------
@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):

    # 🔹 Find user by student_id OR email
    user = db.query(User).filter(
        (User.student_id == data.identifier) |
        (User.email == data.identifier)
    ).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid password")

    # 🔹 Create JWT token
    token = create_access_token({
        "user_id": user.id,
        "role": user.role
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "student_id": user.student_id,
            "role": user.role
        }
    }