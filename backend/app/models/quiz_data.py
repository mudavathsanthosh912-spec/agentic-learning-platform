from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database.db import Base

class StoredQuiz(Base):
    __tablename__ = "stored_quizzes"

    id = Column(Integer, primary_key=True, index=True)
    class_id = Column(Integer, ForeignKey("classrooms.id"))
    created_by = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    filename_reference = Column(String)

class StoredQuizQuestion(Base):
    __tablename__ = "stored_quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("stored_quizzes.id"))
    question = Column(String)
    options = Column(Text) # JSON string
    correct_option = Column(String)
    rationale = Column(String, nullable=True)
