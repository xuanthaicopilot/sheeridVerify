@echo off
cd /d "%~dp0"
node --test lab-vi/server.test.mjs
set "rc=%errorlevel%"
pause
exit /b %rc%
