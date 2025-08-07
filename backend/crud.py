from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime, date
from typing import List, Optional
import models
import schemas
import auth

# User CRUD
def get_user(db: Session, user_id: str):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        full_name=user.full_name,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create initial user stats
    db_stats = models.UserStats(user_id=db_user.id)
    db.add(db_stats)
    db.commit()
    
    return db_user

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()

# User Stats CRUD
def get_user_stats(db: Session, user_id: str):
    return db.query(models.UserStats).filter(models.UserStats.user_id == user_id).first()

def update_user_stats(db: Session, user_id: str, stats_update: schemas.UserStatsUpdate):
    db_stats = db.query(models.UserStats).filter(models.UserStats.user_id == user_id).first()
    if db_stats:
        update_data = stats_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_stats, field, value)
        db.commit()
        db.refresh(db_stats)
    return db_stats

# Daily Progress CRUD
def get_daily_progress(db: Session, user_id: str):
    return db.query(models.DailyProgress).filter(models.DailyProgress.user_id == user_id).order_by(models.DailyProgress.date.desc()).all()

def get_daily_progress_by_date(db: Session, user_id: str, target_date: date):
    return db.query(models.DailyProgress).filter(
        and_(models.DailyProgress.user_id == user_id, models.DailyProgress.date == target_date)
    ).first()

def create_or_update_daily_progress(db: Session, user_id: str, progress_data: dict):
    target_date = progress_data.get('date', date.today())
    
    # Try to get existing progress for today
    db_progress = get_daily_progress_by_date(db, user_id, target_date)
    
    if db_progress:
        # Update existing progress
        for field, value in progress_data.items():
            if hasattr(db_progress, field):
                setattr(db_progress, field, value)
    else:
        # Create new progress record
        db_progress = models.DailyProgress(
            user_id=user_id,
            **progress_data
        )
        db.add(db_progress)
    
    db.commit()
    db.refresh(db_progress)
    return db_progress

def update_game_results(db: Session, user_id: str, game_result: schemas.GameResult):
    """Update user stats and daily progress after a game"""
    today = date.today()
    
    # Update user stats
    db_stats = get_user_stats(db, user_id)
    if db_stats:
        db_stats.total_problems += game_result.problems_solved
        db_stats.correct_answers += game_result.correct_answers
        
        # Calculate new average time
        if db_stats.total_problems > 0:
            db_stats.average_time = (db_stats.average_time * (db_stats.total_problems - game_result.problems_solved) + game_result.time_spent) / db_stats.total_problems
        else:
            db_stats.average_time = game_result.time_spent
        
        db_stats.last_play_date = today
    
    # Update or create daily progress
    db_progress = get_daily_progress_by_date(db, user_id, today)
    if db_progress:
        db_progress.problems_solved += game_result.problems_solved
        db_progress.correct_answers += game_result.correct_answers
        db_progress.average_time = (db_progress.average_time + game_result.time_spent) / 2
        db_progress.completed = db_progress.problems_solved >= 10
    else:
        db_progress = models.DailyProgress(
            user_id=user_id,
            date=today,
            problems_solved=game_result.problems_solved,
            correct_answers=game_result.correct_answers,
            average_time=game_result.time_spent,
            completed=game_result.problems_solved >= 10
        )
        db.add(db_progress)
    
    # Update streaks
    all_progress = get_daily_progress(db, user_id)
    current_streak = calculate_current_streak(all_progress)
    
    if db_stats:
        db_stats.current_streak = current_streak
        db_stats.longest_streak = max(db_stats.longest_streak, current_streak)
    
    db.commit()
    db.refresh(db_stats)
    db.refresh(db_progress)
    
    return db_stats

def calculate_current_streak(progress_list: List[models.DailyProgress]) -> int:
    """Calculate current streak based on daily progress"""
    if not progress_list:
        return 0
    
    # Sort by date descending
    sorted_progress = sorted(progress_list, key=lambda x: x.date, reverse=True)
    
    streak = 0
    for progress in sorted_progress:
        if progress.completed:
            streak += 1
        else:
            break
    
    return streak