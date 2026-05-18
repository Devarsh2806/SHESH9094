@echo off
echo ===================================================
echo   SHESH9094 - THE NEWS INTELLIGENCE SOVEREIGNTY
echo ===================================================
echo.

echo [+] Initializing Backend Sentinel...
cd backend

if not exist venv (
    echo [!] ERROR: Virtual environment not found. Run PACKAGE_PROJECT.bat first.
    pause
    exit /b 1
)

if not exist static (
    echo [!] WARNING: Frontend bundle not found. Serving API ONLY.
)

call venv\Scripts\activate.bat

echo [+] Starting Professional Dashboard at http://localhost:8000
echo [+] Press Ctrl+C to stop the system.
echo.

rem Use start to open the browser automatically
start http://localhost:8000

uvicorn app.main:app --host 0.0.0.0 --port 8000
pause
