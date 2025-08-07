from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Date, ARRAY, Text, Numeric
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="user")  # user or admin
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    stats = relationship("UserStats", back_populates="user", uselist=False)
    daily_progress = relationship("DailyProgress", back_populates="user")

class UserStats(Base):
    __tablename__ = "user_stats"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, unique=True)
    total_problems = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    average_time = Column(Numeric, default=0)
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    badges = Column(ARRAY(String), default=list)
    last_play_date = Column(Date)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="stats")

class DailyProgress(Base):
    __tablename__ = "daily_progress"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    problems_solved = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    average_time = Column(Numeric, default=0)
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="daily_progress")

    # Unique constraint for user_id and date
    __table_args__ = ({'sqlite_autoincrement': True},)