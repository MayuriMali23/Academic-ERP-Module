@echo off
echo ========================================================
echo Starting CIMDR EduPortal Frontend...
echo ========================================================
echo.

cd frontend

echo Installing dependencies...
call npm install

echo Running development server...
call npm run dev
pause
