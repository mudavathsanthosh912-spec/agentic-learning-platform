from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.notification import Notification
from app.models.enrollment import Enrollment
from app.models.classroom import Classroom
from app.dependencies import get_current_user

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/my-notifications")
def get_my_notifications(token: str, db: Session = Depends(get_db)):
    user = get_current_user(f"Bearer {token}", db)
    # Get all notifications for the user
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.id.desc()).all()
    
    result = []
    class_map = {}
    for n in notifs:
        c_name = n.class_code
        c_subject = None
        if n.class_code:
            if n.class_code not in class_map:
                c = db.query(Classroom).filter(Classroom.class_code == n.class_code).first()
                if c:
                    class_map[n.class_code] = {"name": c.name, "subject": c.subject}
                else:
                    class_map[n.class_code] = {"name": n.class_code, "subject": None}
            
            c_obj = class_map[n.class_code]
            c_name = c_obj.get("name")
            c_subject = c_obj.get("subject")

        result.append({
            "id": n.id,
            "message": n.message,
            "is_read": n.is_read,
            "class_code": n.class_code,
            "class_name": c_name,
            "class_subject": c_subject
        })
        
    return {"notifications": result}


# 🔥 BROADCAST TO CLASS
@router.post("/broadcast")
def broadcast(
    class_code: str,
    message: str,
    token: str,
    db: Session = Depends(get_db)
):
    user = get_current_user(f"Bearer {token}", db)
    
    if user.role.lower() != "professor":
        raise HTTPException(status_code=403, detail="Only professors can broadcast")

    classroom = db.query(Classroom).filter(Classroom.class_code == class_code).first()
    if not classroom:
        raise HTTPException(status_code=404, detail="Classroom not found")

    students = db.query(Enrollment).filter(
        Enrollment.class_id == classroom.id
    ).all()

    for s in students:
        n = Notification(user_id=s.user_id, message=message, class_code=class_code)
        db.add(n)

    db.commit()

    return {"message": "Notification sent to class"}