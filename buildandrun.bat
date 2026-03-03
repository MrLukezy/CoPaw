@echo off
cd /d "%~dp0console"
echo Building copaw-console...
call npm run build
if %errorlevel% neq 0 (
    echo.
    echo Build failed!
    pause
    exit /b 1
)

echo.
echo Syncing to backend static directory...
set "DEST=%~dp0src\copaw\console"
if exist "%DEST%" (
    rmdir /s /q "%DEST%"
)
xcopy /e /i /y "%~dp0console\dist" "%DEST%"

echo.
echo Build and sync complete!
echo.
echo Starting CoPaw server...
echo Press Ctrl+C to stop the server.
echo.
cd /d "%~dp0"

REM Activate virtual environment if exists
if exist "%~dp0.venv\Scripts\activate.bat" (
    call "%~dp0.venv\Scripts\activate.bat"
)

copaw app
pause
