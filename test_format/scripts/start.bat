@echo off
chcp 65001 >nul
title Exam Formatter

echo ========================================
echo   Exam Formatter - Starting...
echo ========================================
echo.

cd /d "%~dp0.."

if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed. Check network and try again.
        pause
        exit /b 1
    )
    echo [DONE] Dependencies installed.
    echo.
)

echo [INFO] Starting web server...
start "" /B cmd /c "node server\index.js"

timeout /t 3 /nobreak >nul

echo [INFO] Opening browser...
start http://localhost:3000

echo.
echo ========================================
echo   Server running at http://localhost:3000
echo.
echo   Close this window to stop the server.
echo ========================================
echo.

pause
