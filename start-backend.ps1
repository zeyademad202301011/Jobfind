# Start Laravel Backend Server
Write-Host "Starting Laravel Backend Server..." -ForegroundColor Green

# Navigate to backend directory
Set-Location ".\backend"

# Check if PHP is available
if (-not (Get-Command php -ErrorAction SilentlyContinue)) {
    Write-Host "Error: PHP is not installed or not in PATH" -ForegroundColor Red
    exit 1
}

# Check if artisan file exists
if (-not (Test-Path "artisan")) {
    Write-Host "Error: artisan file not found in backend directory" -ForegroundColor Red
    exit 1
}

# Start the server
Write-Host "Starting server on port 8000..." -ForegroundColor Yellow
php artisan serve --port=8000

# Return to root directory
Set-Location ".."

