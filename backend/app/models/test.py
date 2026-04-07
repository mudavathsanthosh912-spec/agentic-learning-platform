from sqlalchemy import Column, Integer, String, ForeignKey
from app.database.db import Base

class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    class_id = Column(Integer, ForeignKey("classrooms.id"))

    filename = Column(String)
    score = Column(Integer)