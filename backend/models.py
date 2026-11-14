from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from datetime import datetime

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    course = Column(String(100), nullable=False)
    branch = Column(String(100), nullable=False)
    passout_year = Column(Integer, nullable=False)
    skills = Column(String(1000), nullable=False)
    career_goal = Column(String(200), nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)