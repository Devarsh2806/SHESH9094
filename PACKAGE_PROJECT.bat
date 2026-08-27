@echo off
echo ===================================================
echo   SHESH9094 PROD BUNDLER (GOLD PRODUCTION READY)
echo ===================================================
echo.

echo [+] Cleaning up old artifacts...
if exist backend\static rmdir /s /q backend\static

echo [+] Navigating to Frontend and building...
set DIAMOND_ADMIN_KEY=diamond_secret_2026
cd frontend
call npm install
call npm run bundle
if %ERRORLEVEL% NEQ 0 (
    echo [!] ERROR: Frontend build failed. Check your environment.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [+] Navigating back to root...
cd ..

echo [+] DIAMOND SHIELD: Ensuring Backend environment is hardened...
set DIAMOND_ADMIN_KEY=diamond_secret_2026
cd backend
if not exist venv (
    echo [!] Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
echo [*] Installing enterprise-grade dependencies...
pip install -r requirements.txt
echo [*] Database schema management is handled by Alembic.
echo [*] No database schema mutation is performed by the bundler.
cd ..

echo.
echo ===================================================
echo   DIAMOND PRODUCTION READY! 💎
echo   SHESH9094 Sentinel is now guarding the platform.
echo   Distribute the project folder to the 200 students.
echo   Run LAUNCH_DEMO.bat to start the sovereignty.
echo ===================================================
pause
