from sqlalchemy import Column, Integer, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database.db import Base


class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(Integer, primary_key=True)

    student_id = Column(Integer, ForeignKey("users.id"))
    class_id = Column(Integer, ForeignKey("classrooms.id"))
    quiz_id = Column(Integer, ForeignKey("stored_quizzes.id"), nullable=True)

    score = Column(Integer)
    created_at = Column(DateTime, default=func.now())