from __future__ import annotations
from typing import Optional
from datetime import datetime
from sqlmodel import SQLModel, Field


class ScoreBase(SQLModel):
    player: str
    score: int


class Score(ScoreBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ScoreCreate(ScoreBase):
    pass


class ScoreRead(ScoreBase):
    id: int
    created_at: datetime
