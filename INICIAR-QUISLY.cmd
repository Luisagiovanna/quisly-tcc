@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js LTS pelo site https://nodejs.org e abra este arquivo novamente.
  pause
  exit /b 1
)
if not exist node_modules (
  call npm ci --no-audit --no-fund
  if errorlevel 1 (
    echo Nao foi possivel instalar. Verifique a internet.
    pause
    exit /b 1
  )
)
echo Abra http://127.0.0.1:5173 no navegador. Mantenha esta janela aberta.
call npm run dev -- --host 127.0.0.1 --port 5173
pause

