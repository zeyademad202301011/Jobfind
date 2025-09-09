# Start Both Backend and Frontend Servers
Write-Host "Starting JobFind Application..." -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan

# Start backend in a new PowerShell window
Write-Host "Starting Backend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD'; .\start-backend.ps1"

# Wait a moment for backend to start
Start-Sleep -Seconds 3

# Start frontend in a new PowerShell window
Write-Host "Starting Frontend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PWD'; .\start-frontend.ps1"

Write-Host "Both servers are starting in separate windows..." -ForegroundColor Yellow
Write-Host "Backend: http://localhost:8002" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "API: http://localhost:8002/api/v1" -ForegroundColor Cyan

