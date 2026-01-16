@echo off
REM Setup script for Viva Voce Interview Bot

echo ========================================
echo Viva Voce Interview Bot - Setup
echo ========================================
echo.

REM Check Python version
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.11 or higher
    pause
    exit /b 1
)

echo [1/5] Checking Python version...
python -c "import sys; exit(0 if sys.version_info >= (3, 11) else 1)"
if errorlevel 1 (
    echo ERROR: Python 3.11+ required
    pause
    exit /b 1
)
echo ✓ Python version OK

echo.
echo [2/5] Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed

echo.
echo [3/5] Creating directories...
if not exist "uploads" mkdir uploads
if not exist "sessions" mkdir sessions
if not exist "static" mkdir static
echo ✓ Directories created

echo.
echo [4/5] Checking environment variables...
if not exist ".env" (
    echo WARNING: .env file not found
    echo Creating from .env.example...
    copy .env.example .env
    echo.
    echo IMPORTANT: Please edit .env and add your GEMINI_API_KEY
    echo Get your API key from: https://ai.google.dev/
    echo.
)
echo ✓ Environment setup complete

echo.
echo [5/5] Verifying installation...
python -c "import fastapi, paperqa; print('✓ All imports successful')"
if errorlevel 1 (
    echo ERROR: Import verification failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit .env and add your GEMINI_API_KEY
echo 2. Run: python app.py
echo 3. Open: http://localhost:8000
echo.
echo For help, see README.md
echo.
pause
