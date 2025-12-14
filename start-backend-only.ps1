# Start Backend Only
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   STARTING BACKEND API" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

cd backend
Write-Host "Starting backend on port 3001..." -ForegroundColor Green
npm run dev

Write-Host "`nPress any key to close..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

