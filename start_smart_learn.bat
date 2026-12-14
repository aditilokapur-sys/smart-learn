@echo off
title SMART LEARN - Adaptive Learning Platform
cd /d "%~dp0"
set "PATH=C:\Users\Aditi\AppData\Local\nodejs\node-v26.14.0-win-x64;%PATH%"
set "NODE_OPTIONS=--use-system-ca"
echo Starting SMART LEARN Platform at http://localhost:4000 ...
start "" cmd /c "timeout /t 2 >nul && start http://localhost:4000"
npm run start
pause
