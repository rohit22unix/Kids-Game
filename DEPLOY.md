# Deploy THE FUN GAME ZONE on Render

## 1) Push project to GitHub
1. Create a new GitHub repository.
2. Upload this project folder (do not include `.venv`).

## 2) Create service on Render
1. Go to https://render.com and sign in.
2. Click **New +** -> **Web Service**.
3. Connect your GitHub account and pick this repository.

## 3) Configure service
If Render detects `render.yaml`, most values are auto-filled.
If not, use these values manually:

- Runtime: `Python`
- Build Command: `pip install -r requirements.txt`
- Start Command: `python run_webapp.py`

## 4) Deploy
1. Click **Create Web Service**.
2. Wait for deployment to complete.
3. Open the provided URL and share it.

## 5) Update after changes
1. Commit and push changes to GitHub.
2. Render auto-deploys from the latest commit.

## Notes
- App listens on Render's `PORT` automatically via `run_webapp.py`.
- Puzzle data is served from `data/puzzles.json` in the repo.
