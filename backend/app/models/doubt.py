from sqlalchemy import Column, Integer, String, ForeignKey
from app.database.db import Base


class Doubt(Base):
    __tablename__ = "doubts"

    id = Column(Integer, primary_key=True, index=True)

    student_id = Column(Integer, ForeignKey("users.id"))
    class_id = Column(Integer, ForeignKey("classrooms.id"))

    question = Column(String)
    answer = Column(String, nullable=True)