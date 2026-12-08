@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js >= 22.15 tu https://nodejs.org/
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(a<22||(a===22&&b<15))process.exit(1);console.log('Node.js '+process.versions.node+' - OK')"
if errorlevel 1 (
  echo Node.js phien ban qua cu.
  pause
  exit /b 1
)
echo Moi truong san sang. Khong can cai thu vien ngoai.
pause
