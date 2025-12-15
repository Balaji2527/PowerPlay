@echo off
echo ========================================
echo   PowerPlay E-Commerce Platform
echo ========================================
echo.

REM Kill any process on port 8080
echo Checking for existing server...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080 ^| findstr LISTENING') do (
    echo Stopping process on port 8080...
    taskkill /F /PID %%a 2>nul
)

cd backend

REM Check if venv exists
if not exist "venv" (
    echo.
    echo Creating virtual environment...
    python -m venv venv
)

echo.
echo Activating virtual environment...
call venv\Scripts\activate

echo Installing/updating dependencies...
pip install -q -r requirements.txt

echo.
echo ========================================
echo   Starting PowerPlay Server...
echo ========================================
echo.
echo   URL:      http://localhost:8080
echo   Frontend: ../frontend/
echo   Backend:  Python Flask
echo   Database: ../database/powerplay.db
echo.
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

python app.py
