# DemandIQ — Demand Prediction Dashboard

A fullstack demand prediction app:
- Flask backend (`backend/`) fetching Supabase data
- Next.js frontend (`frontend/`) dashboard with AI insights

## Project structure

- `backend/`
  - `app.py` - Flask API routes
  - `.env` - Supabase config (not tracked)
  - `requirements.txt`
- `frontend/`
  - `app/` - Next.js App Router pages
  - `components/Sidebar.js`
  - `globals.css` and Tailwind v4 setup

## Setup

### 1) Backend

```bash
cd backend
python -m venv .venv
.venv\\Scripts\\activate
python -m pip install -U pip
python -m pip install Flask Flask-Cors python-dotenv requests
pip freeze > requirements.txt
python app.py

### 2)Frontend

```bash
cd frontend
npm install
npm run dev