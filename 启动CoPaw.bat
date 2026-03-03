@echo off
chcp 65001 >nul
echo 正在启动 CoPaw...
echo.
echo 启动后请访问: http://127.0.0.1:8088/
echo 按 Ctrl+C 可停止服务
echo.
cd /d "%~dp0"
call .venv\Scripts\activate.bat
copaw app
pause
