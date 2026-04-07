from sqlalchemy import Column, Integer, DateTime
from sqlalchemy.sql import func
from app.database.db import Base

class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer)
    score = Column(Integer)
    created_at = Column(DateTime, default=func.now())