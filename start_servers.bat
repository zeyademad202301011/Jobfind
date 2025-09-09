@echo off
echo 🚀 JobFinder Server Starter (Windows)
echo.

REM === Start MongoDB ===
echo Starting MongoDB...

REM OPTION A: If MongoDB is installed as a Windows service (default with MSI)
net start MongoDB
if errorlevel 1 (
    echo ⚠️ Could not start MongoDB service (maybe already running or needs Admin rights).
) else (
    echo ✅ MongoDB service started
)

REM OPTION B: Run mongod manually (uncomment if you don’t use the Windows service)
REM start "" "C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe" --dbpath "C:\data\db" --bind_ip 127.0.0.1 --port 27017
REM echo ✅ MongoDB process started manually

echo.

REM === Check project structure ===
if not exist "backend" (
    echo ❌ Backend directory not found!
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ❌ Frontend directory not found!
    pause
    exit /b 1
)

echo ✅ Project structure verified
echo.

REM === Python check ===
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found! Please install Python and add it to your PATH.
    pause
    exit /b 1
)

REM === Install Python dependencies ===
if not exist "requirements.txt" (
    echo ❌ requirements.txt not found!
    pause
    exit /b 1
)

echo Installing Python dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Failed to install Python dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed
echo.

REM === Start backend/frontend servers ===
echo Starting servers...
python start_servers.py

pause
