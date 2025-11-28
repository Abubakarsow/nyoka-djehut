@echo off
echo ==========================================
echo   Starting Nyoka-Djehut System
echo ==========================================

echo 1. Starting Backend Server...
start "Backend Server" /D "backend" npm start

echo 2. Starting Frontend Application...
start "Frontend App" /D "react-app" npm run dev

echo.
echo System is starting up!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Keep this window open or minimize it.
echo Closing the other windows will stop the servers.
pause
