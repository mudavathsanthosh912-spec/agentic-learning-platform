from sqlalchemy import Column, Integer, String, ForeignKey
from app.database.db import Base
import random
import string


def generate_class_code():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))


class Classroom(Base):
    __tablename__ = "classrooms"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    subject = Column(String)

    class_code = Column(String, unique=True, index=True, default=generate_class_code)

    created_by = Column(Integer, ForeignKey("users.id"))  # ✅ FIXED