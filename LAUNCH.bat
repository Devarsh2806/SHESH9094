@echo off
title Shesh9094 — Intelligence Platform Launcher
color 0A

echo.
echo  ╔═══════════════════════════════════════════════════╗
echo  ║        SHESH9094 — Sovereign Intelligence         ║
echo  ║        v3.0 Diamond Production Launcher           ║
echo  ╚═══════════════════════════════════════════════════╝
echo.
echo  Starting all services...
echo.

:: Start Backend
echo  [1/2] Launching Backend API (FastAPI)...
start "Shesh9094 Backend" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000 --log-level info"
timeout /t 3 /nobreak >nul

:: Start Frontend
echo  [2/2] Launching Frontend (Vite Dev Server)...
start "Shesh9094 Frontend" cmd /k "cd /d %~dp0frontend && npm run dev -- --host 0.0.0.0"
timeout /t 4 /nobreak >nul

echo.
echo  ╔═══════════════════════════════════════════════════╗
echo  ║  Platform is starting up...                       ║
echo  ║                                                   ║
echo  ║  🌐 Open in browser:                              ║
echo  ║     http://localhost:5173         (default)       ║
echo  ║     http://shesh9094:5173         (branded URL)   ║
echo  ║                                                   ║
echo  ║  📡 Backend API:                                  ║
echo  ║     http://localhost:8000/docs    (Swagger UI)    ║
echo  ║     http://localhost:8000/api/v1/health           ║
echo  ║                                                   ║
echo  ║  🔐 Test Login:                                   ║
echo  ║     Email: devmontu.43@gmail.com                  ║
echo  ║     Pass:  123456                                 ║
echo  ╚═══════════════════════════════════════════════════╝
echo.
echo  Press any key to open the browser...
pause >nul
start http://localhost:5173
