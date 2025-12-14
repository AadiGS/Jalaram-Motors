# Stop All Services Script
Write-Host "`n========================================" -ForegroundColor Red
Write-Host "   STOPPING ALL SERVICES" -ForegroundColor Red
Write-Host "========================================`n" -ForegroundColor Red

$ports = @(3000, 3001, 3002)
$stopped = 0

foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($connections) {
        $processes = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($proc in $processes) {
            try {
                $processName = (Get-Process -Id $proc -ErrorAction SilentlyContinue).ProcessName
                Write-Host "Stopping $processName on port $port (PID: $proc)..." -ForegroundColor Yellow
                Stop-Process -Id $proc -Force -ErrorAction Stop
                $stopped++
                Write-Host "  ✅ Stopped" -ForegroundColor Green
            } catch {
                Write-Host "  ⚠️  Could not stop process $proc" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "No process found on port $port" -ForegroundColor Gray
    }
}

Write-Host "`n========================================" -ForegroundColor Red
if ($stopped -gt 0) {
    Write-Host "   $stopped SERVICE(S) STOPPED" -ForegroundColor Red
} else {
    Write-Host "   NO SERVICES WERE RUNNING" -ForegroundColor Gray
}
Write-Host "========================================`n" -ForegroundColor Red

