@echo off
cd /d "%~dp0"
echo Open http://localhost:8080 in your browser.
echo Keep this window open while using WatchNext.
where node >nul 2>&1
if %errorlevel% equ 0 (
  node server.js
  pause
  exit /b
)
where py >nul 2>&1
if %errorlevel% equ 0 (
  py -m http.server 8080 --bind 127.0.0.1
  pause
  exit /b
)
where python >nul 2>&1
if %errorlevel% equ 0 (
  python -m http.server 8080 --bind 127.0.0.1
  pause
  exit /b
)
echo Node.js or Python is needed to run the local server.
pause
