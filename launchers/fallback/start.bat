@echo off
REM Lobster Launcher Windows Fallback Batch File
REM This is a terminal-based fallback for Windows users

echo Starting Lobster Launcher...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if we have the necessary dependencies
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Detect system configuration
echo Detecting system configuration...
node -e "console.log('System detection not available in batch fallback')" 2>nul

REM Start the server
echo Starting server on http://localhost:3000
echo.
echo Please open your web browser and navigate to http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js

pause