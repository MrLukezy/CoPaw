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
pause
