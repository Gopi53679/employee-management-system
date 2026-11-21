@echo off
echo Starting Employee Management System...

REM Start Backend
start "EMS Backend (Django)" cmd /k "py -3.11 backend\manage.py runserver 127.0.0.1:8000"

REM Start Frontend
start "EMS Frontend (Vite React)" cmd /k "cd frontend && ""%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"" .\node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5173"

echo.
echo ==============================================
echo  Backend:  http://127.0.0.1:8000/api/v1/
echo  Frontend: http://127.0.0.1:5173/
echo ==============================================
echo.
