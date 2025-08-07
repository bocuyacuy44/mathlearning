from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime, date

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserProfile(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    role: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Daily Progress Schemas
class DailyProgressBase(BaseModel):
    date: date
    problems_solved: int = 0
    correct_answers: int = 0
    average_time: float = 0
    completed: bool = False

class DailyProgressCreate(DailyProgressBase):
    user_id: str

class DailyProgress(DailyProgressBase):
    id: str
    user_id: str
    created_at: datetime
    day: int

    class Config:
        from_attributes = True

# User Stats Schemas
class UserStatsBase(BaseModel):
    total_problems: int = 0
    correct_answers: int = 0
    average_time: float = 0
    current_streak: int = 0
    longest_streak: int = 0
    badges: List[str] = []
    last_play_date: Optional[str] = None

class UserStatsCreate(UserStatsBase):
    user_id: str

class UserStatsUpdate(BaseModel):
    total_problems: Optional[int] = None
    correct_answers: Optional[int] = None
    average_time: Optional[float] = None
    current_streak: Optional[int] = None
    longest_streak: Optional[int] = None
    badges: Optional[List[str]] = None
    last_play_date: Optional[str] = None

class UserStats(UserStatsBase):
    id: str
    user_id: str
    daily_progress: List[DailyProgress] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Game result schemas
class GameResult(BaseModel):
    problems_solved: int
    correct_answers: int
    time_spent: float