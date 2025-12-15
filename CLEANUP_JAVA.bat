@echo off
echo ========================================
echo   Cleaning Up Java Files
echo ========================================
echo.
echo This will remove:
echo - src/ folder (Java source files)
echo - target/ folder (Java compiled files)
echo - pom.xml (Maven configuration)
echo - .vscode/launch.json (Java launch config)
echo - Java-related documentation
echo.
echo Press Ctrl+C to cancel, or
pause

echo.
echo Removing Java files and folders...

REM Remove Java source and target folders
if exist "src" (
    echo Removing src/...
    rmdir /s /q "src"
)

if exist "target" (
    echo Removing target/...
    rmdir /s /q "target"
)

REM Remove Maven files
if exist "pom.xml" (
    echo Removing pom.xml...
    del /q "pom.xml"
)

REM Remove old run scripts
if exist "run.bat" (
    echo Removing old run.bat...
    del /q "run.bat"
)

if exist "RUN_PYTHON.bat" (
    echo Removing RUN_PYTHON.bat...
    del /q "RUN_PYTHON.bat"
)

REM Remove data folder (if exists)
if exist "data" (
    echo Removing data/...
    rmdir /s /q "data"
)

REM Remove HOW_TO_RUN.md (Java-specific)
if exist "HOW_TO_RUN.md" (
    echo Removing HOW_TO_RUN.md...
    del /q "HOW_TO_RUN.md"
)

if exist "PYTHON_README.md" (
    echo Removing PYTHON_README.md...
    del /q "PYTHON_README.md"
)

echo.
echo ========================================
echo   Cleanup Complete!
echo ========================================
echo.
echo The project now has a clean structure:
echo   - frontend/   (HTML, CSS, JS)
echo   - backend/    (Python Flask)
echo   - database/   (SQLite)
echo.
echo To run the application:
echo   RUN.bat
echo.
pause
