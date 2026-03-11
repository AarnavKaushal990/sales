@echo off
echo.
echo ========================================
echo Sales Insight Automator - Quick Start
echo ========================================
echo.

REM Check if node is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    exit /b 1
)

echo ✓ Node.js detected

REM Backend setup
echo.
echo [1/4] Setting up Backend...
cd backend
if not exist ".env" (
    echo Creating .env from template...
    copy .env.example .env
    echo Please edit backend\.env with your API keys before running!
)

echo Installing backend dependencies...
call npm install
echo ✓ Backend ready

REM Frontend setup
echo.
echo [2/4] Setting up Frontend...
cd ..\frontend
echo Installing frontend dependencies...
call npm install
echo ✓ Frontend ready

cd ..

REM Docker option
echo.
echo [3/4] Docker Setup
echo Docker is optional. You can run with:
echo   docker-compose up --build
echo.

REM Summary
echo.
echo [4/4] Summary
echo ========================================
echo ✓ Setup Complete!
echo.
echo NEXT STEPS:
echo.
echo Option A - Local Development:
echo   1. Edit backend\.env with your API keys
echo   2. Terminal 1: cd backend ^&^& npm start
echo   3. Terminal 2: cd frontend ^&^& npm run dev
echo   4. Open http://localhost:5173
echo.
echo Option B - Docker:
echo   1. Edit backend\.env with your API keys
echo   2. Run: docker-compose up --build
echo   3. Open http://localhost:3000
echo.
echo Option C - Production Deployment:
echo   1. Read DEPLOYMENT_GUIDE.md
echo   2. Push to GitHub
echo   3. Deploy to Render (backend) and Vercel (frontend)
echo.
echo Test with: sales_q1_2026.csv
echo.
pause
