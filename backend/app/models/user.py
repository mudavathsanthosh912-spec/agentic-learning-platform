from sqlalchemy import Column, Integer, String
from app.database.db import Base


class User(Base):
    __tablename__ = "users"

    # 🔹 Internal ID (used for database relations)
    id = Column(Integer, primary_key=True, index=True)

    # 🔹 Student ID (like 24BDS044) → only for students
    student_id = Column(String, unique=True, index=True, nullable=True)

    # 🔹 Basic Info
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)

    # 🔹 Role system
    role = Column(String, nullable=False)  # "student" or "professor"

    # 🔹 Academic Info (needed for generating student_id)
    department = Column(String, nullable=True)  # BDS / BCS / BEC 
    batch = Column(String, nullable=True)       # 24 / 25 / etc 