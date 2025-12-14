# Test Backend Startup
Write-Host "Testing backend startup..." -ForegroundColor Cyan

cd backend

Write-Host "`nChecking dependencies..." -ForegroundColor Yellow
if (!(Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host "`nStarting backend..." -ForegroundColor Green
npm run dev 2>&1 | Tee-Object -FilePath "../backend-log.txt"

