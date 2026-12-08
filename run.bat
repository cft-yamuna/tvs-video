@echo off
cd /d "%~dp0"

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo Node.js and npm are required to run this app.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    call npm ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)

start "Video Display" cmd /k "npm start"

powershell -NoProfile -Command "$url = 'http://localhost:3000/videos'; for ($i = 0; $i -lt 60; $i++) { try { $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { exit 0 } } catch {} Start-Sleep -Seconds 1 }; exit 1"
if errorlevel 1 (
    echo The app did not start. Check the Video Display window for errors.
    pause
    exit /b 1
)

start "" "http://localhost:3000/videos"
