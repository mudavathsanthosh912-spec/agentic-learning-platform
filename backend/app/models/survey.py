from sqlalchemy import Column, Integer, String, ForeignKey
from app.database.db import Base


class Survey(Base):
    __tablename__ = "survey"

    id = Column(Integer, primary_key=True)
    professor_id = Column(Integer, ForeignKey("users.id"))
    teaching_style = Column(String)