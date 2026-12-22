@echo off
echo Starting Options Academy local server...
start "" http://127.0.0.1:8080/
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local.ps1" -Port 8080
pause
