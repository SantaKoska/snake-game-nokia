from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import select
from typing import List

from .models import Score, ScoreCreate, ScoreRead
from .db import init_db, get_session
from sqlmodel import Session

app = FastAPI(title="Nokia Snake Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/", tags=["health"])
def health() -> dict:
    return {"status": "ok"}


@app.post("/score", response_model=ScoreRead, status_code=201)
def create_score(score_in: ScoreCreate, session: Session = Depends(get_session)) -> ScoreRead:
    db_score = Score.from_orm(score_in)
    session.add(db_score)
    session.commit()
    session.refresh(db_score)
    return db_score


@app.get("/leaderboard", response_model=List[ScoreRead])
def leaderboard(limit: int = 10, session: Session = Depends(get_session)) -> List[ScoreRead]:
    statement = select(Score).order_by(Score.score.desc()).limit(limit)
    results = session.exec(statement).all()
    return results
