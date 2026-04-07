from sqlalchemy.orm import Session
from fastapi import HTTPException
from jose import jwt, JWTError

from app.database.db import SessionLocal
from app.models.user import User
from app.utils.auth import SECRET_KEY, ALGORITHM


# ---------------- DATABASE ----------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- GET CURRENT USER ----------------
def get_current_user(token: str, db: Session):

    if not token:
        raise HTTPException(status_code=401, detail="Missing token")

    # Remove "Bearer "
    token = token.replace("Bearer ", "")

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")

        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user