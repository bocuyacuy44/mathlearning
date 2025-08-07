from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, date
from typing import List
import uvicorn

import models
import schemas
import crud
import auth
from database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Math Training API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

@app.get("/")
def read_root():
    return {"message": "Math Training API is running!"}

# Authentication endpoints
@app.post("/api/auth/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    return crud.create_user(db=db, user=user)

@app.post("/api/auth/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = auth.authenticate_user(db, user_credentials.email, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/auth/me", response_model=schemas.UserProfile)
def get_current_user_profile(current_user: models.User = Depends(auth.get_current_active_user)):
    return current_user

# User Stats endpoints
@app.get("/api/stats", response_model=schemas.UserStats)
def get_user_stats(current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    stats = crud.get_user_stats(db, current_user.id)
    if not stats:
        raise HTTPException(status_code=404, detail="User stats not found")
    
    # Get daily progress
    daily_progress = crud.get_daily_progress(db, current_user.id)
    
    # Convert to response format
    formatted_progress = []
    for progress in daily_progress:
        # Calculate day number (days since Jan 1, 2025)
        day_number = (progress.date - date(2025, 1, 1)).days + 1
        formatted_progress.append(schemas.DailyProgress(
            id=progress.id,
            user_id=progress.user_id,
            date=progress.date,
            problems_solved=progress.problems_solved,
            correct_answers=progress.correct_answers,
            average_time=float(progress.average_time),
            completed=progress.completed,
            created_at=progress.created_at,
            day=day_number
        ))
    
    return schemas.UserStats(
        id=stats.id,
        user_id=stats.user_id,
        total_problems=stats.total_problems,
        correct_answers=stats.correct_answers,
        average_time=float(stats.average_time),
        current_streak=stats.current_streak,
        longest_streak=stats.longest_streak,
        badges=stats.badges or [],
        last_play_date=stats.last_play_date.isoformat() if stats.last_play_date else None,
        daily_progress=formatted_progress,
        created_at=stats.created_at,
        updated_at=stats.updated_at
    )

@app.post("/api/stats/game-result")
def submit_game_result(
    game_result: schemas.GameResult,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    updated_stats = crud.update_game_results(db, current_user.id, game_result)
    return {"message": "Game result submitted successfully", "stats": updated_stats}

@app.put("/api/stats", response_model=schemas.UserStats)
def update_stats(
    stats_update: schemas.UserStatsUpdate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    updated_stats = crud.update_user_stats(db, current_user.id, stats_update)
    if not updated_stats:
        raise HTTPException(status_code=404, detail="User stats not found")
    
    # Get daily progress
    daily_progress = crud.get_daily_progress(db, current_user.id)
    formatted_progress = []
    for progress in daily_progress:
        day_number = (progress.date - date(2025, 1, 1)).days + 1
        formatted_progress.append(schemas.DailyProgress(
            id=progress.id,
            user_id=progress.user_id,
            date=progress.date,
            problems_solved=progress.problems_solved,
            correct_answers=progress.correct_answers,
            average_time=float(progress.average_time),
            completed=progress.completed,
            created_at=progress.created_at,
            day=day_number
        ))
    
    return schemas.UserStats(
        id=updated_stats.id,
        user_id=updated_stats.user_id,
        total_problems=updated_stats.total_problems,
        correct_answers=updated_stats.correct_answers,
        average_time=float(updated_stats.average_time),
        current_streak=updated_stats.current_streak,
        longest_streak=updated_stats.longest_streak,
        badges=updated_stats.badges or [],
        last_play_date=updated_stats.last_play_date.isoformat() if updated_stats.last_play_date else None,
        daily_progress=formatted_progress,
        created_at=updated_stats.created_at,
        updated_at=updated_stats.updated_at
    )

# Daily Progress endpoints
@app.get("/api/progress", response_model=List[schemas.DailyProgress])
def get_daily_progress(current_user: models.User = Depends(auth.get_current_active_user), db: Session = Depends(get_db)):
    progress = crud.get_daily_progress(db, current_user.id)
    formatted_progress = []
    for p in progress:
        day_number = (p.date - date(2025, 1, 1)).days + 1
        formatted_progress.append(schemas.DailyProgress(
            id=p.id,
            user_id=p.user_id,
            date=p.date,
            problems_solved=p.problems_solved,
            correct_answers=p.correct_answers,
            average_time=float(p.average_time),
            completed=p.completed,
            created_at=p.created_at,
            day=day_number
        ))
    return formatted_progress

# Admin endpoints
@app.get("/api/admin/users", response_model=List[schemas.User])
def get_all_users(
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(auth.require_admin),
    db: Session = Depends(get_db)
):
    users = crud.get_users(db, skip=skip, limit=limit)
    return users

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)