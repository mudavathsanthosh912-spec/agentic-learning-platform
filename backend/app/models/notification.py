from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from app.database.db import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String)
    is_read = Column(Boolean, default=False)
    class_code = Column(String, nullable=True)