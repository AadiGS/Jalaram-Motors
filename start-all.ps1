# Start All Services Script
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   STARTING ALL SERVICES" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Kill existing processes on ports 3000, 3001, 3002
Write-Host "Cleaning up existing processes..." -ForegroundColor Yellow
$ports = @(3000, 3001, 3002)
foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connections) {
        $processes = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($proc in $processes) {
            Write-Host "  Stopping process on port $port (PID: $proc)" -ForegroundColor Gray
            Stop-Process -Id $proc -Force -ErrorAction SilentlyContinue
        }
    }
}

Start-Sleep -Seconds 2

# Start Backend
Write-Host "`n[1/3] Starting Backend API (port 3001)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 8

# Start Admin
Write-Host "[2/3] Starting Admin Panel (port 3000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\admin'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 5

# Start Public Frontend
Write-Host "[3/3] Starting Public Site (port 3002)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 10

# Verify services
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   VERIFYING SERVICES" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$services = @(
    @{Name="Backend API"; Port=3001; URL="http://localhost:3001/health"},
    @{Name="Admin Panel"; Port=3000; URL="http://localhost:3000"},
    @{Name="Public Site"; Port=3002; URL="http://localhost:3002"}
)

foreach ($service in $services) {
    $connection = Get-NetTCPConnection -LocalPort $service.Port -State Listen -ErrorAction SilentlyContinue
    if ($connection) {
        Write-Host "✅ $($service.Name) - Running on port $($service.Port)" -ForegroundColor Green
    } else {
        Write-Host "❌ $($service.Name) - NOT running on port $($service.Port)" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   SERVICE URLS" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
Write-Host "Backend API:  http://localhost:3001/health" -ForegroundColor White
Write-Host "Admin Panel:  http://localhost:3000" -ForegroundColor White
Write-Host "              Login: admin@example.com / Admin@123" -ForegroundColor Gray
Write-Host "Public Site:  http://localhost:3002" -ForegroundColor White
Write-Host "`n========================================`n" -ForegroundColor Cyan

Write-Host "Press any key to close this window (services will keep running)..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

