# Nokia Snake (Nokia look)

This project contains a FastAPI backend and a Next.js frontend implementing a single-player Snake game with keyboard and touch controls, local high-score persistence, and leaderboard submission.

## Run backend

1. cd backend
2. python -m venv .venv && .venv\Scripts\activate
3. pip install -r requirements.txt
4. uvicorn app.main:app --reload --port 8000

The backend provides:
- POST /score — submit a score { player, score }
- GET /leaderboard — get top scores

## Run frontend

1. cd frontend
2. npm install
3. npm run dev

Set `NEXT_PUBLIC_API_BASE` if your API runs on a different origin (defaults to http://localhost:8000)

## Notes
- Scores are saved to a local SQLite database in `backend/database.db`.
- High score and player name are stored in `localStorage` in the browser.
