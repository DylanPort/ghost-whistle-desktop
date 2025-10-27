@echo off
echo.
echo ========================================
echo   Ghost Whistle Desktop - Setup
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Please download and install Node.js from:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Check Node.js version
echo Checking Node.js version...
node --version
echo.

REM Install dependencies
echo Installing dependencies...
echo This may take a few minutes...
echo.
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Installation Complete!
echo ========================================
echo.
echo What would you like to do?
echo.
echo [1] Run in development mode
echo [2] Build Windows executable
echo [3] Exit
echo.
set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" (
    echo.
    echo Starting Ghost Whistle Desktop in development mode...
    echo.
    call npm run dev
) else if "%choice%"=="2" (
    echo.
    echo Building Windows executable...
    echo This may take several minutes...
    echo.
    call npm run build:win
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ========================================
        echo   Build Complete!
        echo ========================================
        echo.
        echo Your executable is located at:
        echo %cd%\dist\
        echo.
        echo Opening dist folder...
        start explorer.exe "%cd%\dist"
    ) else (
        echo.
        echo ERROR: Build failed!
    )
) else if "%choice%"=="3" (
    echo.
    echo Exiting...
    exit /b 0
) else (
    echo.
    echo Invalid choice!
)

echo.
pause

