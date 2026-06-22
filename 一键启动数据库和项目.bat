@echo off
setlocal

set "ELEVATED_FLAG=%~1"
set "PROJECT_DIR=%~dp0"
set "APP_URL=http://127.0.0.1:5173/"
set "MYSQL_EXE=E:\MySQL\MySQL Server 8.0\bin\mysqld.exe"

cd /d "%PROJECT_DIR%"

set "IS_ADMIN=0"
net session >nul 2>nul
if not errorlevel 1 set "IS_ADMIN=1"

echo ==========================================
echo Civil Service Exam Prep - One Click Start
echo ==========================================
echo.

set "MYSQL_SERVICE="
for %%S in (MySQL80 MySQL mysql80 mysql) do (
  sc query "%%S" >nul 2>nul
  if not errorlevel 1 (
    if not defined MYSQL_SERVICE set "MYSQL_SERVICE=%%S"
  )
)

if defined MYSQL_SERVICE (
  sc query "%MYSQL_SERVICE%" | find /I "RUNNING" >nul
  if errorlevel 1 (
    echo Starting MySQL service: %MYSQL_SERVICE%
    net start "%MYSQL_SERVICE%" >nul 2>nul
    if errorlevel 1 (
      echo.
      echo MySQL service needs administrator permission.
      if "%IS_ADMIN%"=="0" (
        if /I "%ELEVATED_FLAG%"=="--elevated" (
          echo MySQL service failed to start even after elevation.
          pause
          exit /b 1
        )
        echo A UAC window may appear. Please click Yes.
        powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath '%~f0' -ArgumentList '--elevated' -Verb RunAs"
      ) else (
        echo MySQL service failed to start. Please check MySQL service status.
        pause
      )
      exit /b
    )
  ) else (
    echo MySQL service is already running: %MYSQL_SERVICE%
  )
) else (
  echo MySQL service was not found.
  if exist "%MYSQL_EXE%" (
    echo Trying to start MySQL by mysqld.exe...
    start "MySQL Server" /min "%MYSQL_EXE%" --console
    timeout /t 5 /nobreak >nul
  ) else (
    echo MySQL executable was not found: %MYSQL_EXE%
    echo Please check MySQL installation or service name.
  )
)

where npm >nul 2>nul
if errorlevel 1 (
  echo.
  echo npm was not found. Please install Node.js or add npm to PATH.
  pause
  exit /b 1
)

if not exist "%PROJECT_DIR%node_modules" (
  echo.
  echo node_modules was not found. Please run npm install first.
  pause
  exit /b 1
)

echo.
echo Starting project dev server...
start "Civil Service Exam Prep Dev Server" cmd /k "cd /d "%PROJECT_DIR%" && npm run dev"

echo.
echo Opening browser: %APP_URL%
timeout /t 5 /nobreak >nul
start "" "%APP_URL%"

echo.
echo Done. You can close this window.
timeout /t 3 /nobreak >nul
