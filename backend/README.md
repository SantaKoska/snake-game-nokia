# Nokia Snake Backend

This backend provides a minimal API for the Snake game using FastAPI + SQLModel (SQLite).

## Endpoints

- `POST /score` — submit a score
  - body: { "player": string, "score": number }
  - returns the saved score with id and created_at

- `GET /leaderboard` — get top scores
  - query: `limit` (optional, default 10)
  - returns array of scores sorted by `score` desc

## Notes
- DB is a local SQLite file `database.db` created on startup by `init_db()`.
- CORS is enabled for local development.

Run locally:

uvicorn app.main:app --reload --port 8000
