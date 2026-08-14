@echo off
title Starting AI Crop Disease Diagnoser Full-Stack Application
echo ========================================================
echo   Starting AI Crop Disease Diagnoser
echo   Backend: FastAPI (http://localhost:8000)
echo   Frontend: Next.js (http://localhost:3000)
echo ========================================================

:: Check if virtual environment exists
if not exist "venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    python -m venv venv
    call .\venv\Scripts\activate
    pip install -r crop-disease-diagnoser\backend\requirements.txt
)

:: Start Backend in a separate window
echo Starting FastAPI Backend...
start "CropAI Backend API (Port 8000)" cmd /k "set PYTHONPATH=crop-disease-diagnoser\backend && .\venv\Scripts\uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

:: Start Frontend in current window
echo Starting Next.js Frontend...
cd crop-disease-diagnoser\frontend
npm run dev
