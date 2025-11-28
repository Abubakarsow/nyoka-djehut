@echo off
echo Starting Nyoka-Djehut Mobile Farming App...

echo Starting MongoDB (Ensure it is installed and running)...
start "Backend" cmd /k "cd backend && npm start"
start "AI Service" cmd /k "cd ai-service && C:\Python314\python.exe app.py"
start "Frontend" cmd /k "cd react-app && npm run dev"

echo.
echo Services are starting...
echo Frontend: http://localhost:5173
echo Backend: http://localhost:5000
echo AI Service: http://localhost:5001
echo.
echo If windows close immediately, there was an error.
pause
