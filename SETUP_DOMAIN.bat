@echo off
echo ============================================
echo  Shesh9094 — Custom Domain Setup
echo  This will add "shesh9094" to your hosts file
echo  so the app opens as http://shesh9094:5173
echo ============================================
echo.

:: Check for admin privileges
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] This script requires Administrator privileges.
    echo Right-click this file and select "Run as administrator"
    pause
    exit /b 1
)

:: Add entry to hosts file if not already present
findstr /C:"shesh9094" "%SystemRoot%\System32\drivers\etc\hosts" >nul 2>&1
if %errorLevel% equ 0 (
    echo [INFO] shesh9094 entry already exists in hosts file.
) else (
    echo 127.0.0.1    shesh9094 >> "%SystemRoot%\System32\drivers\etc\hosts"
    echo [SUCCESS] Added: 127.0.0.1 shesh9094 to hosts file
)

echo.
echo ============================================
echo  Setup complete!
echo  After starting the app with LAUNCH.bat,
echo  open: http://shesh9094:5173 in your browser
echo  
echo  Pages will show as:
echo    http://shesh9094:5173/dashboard
echo    http://shesh9094:5173/login
echo    http://shesh9094:5173/register
echo    http://shesh9094:5173/market
echo    http://shesh9094:5173/today
echo ============================================
pause
