# Supabase Setup Script
# This script helps you set up the project with Supabase

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Catalog Site - Supabase Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (Test-Path ".env") {
    Write-Host "⚠ .env file already exists" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y" -and $overwrite -ne "Y") {
        Write-Host "Setup cancelled. Using existing .env file." -ForegroundColor Yellow
        $skipEnv = $true
    }
}

if (-not $skipEnv) {
    # Get Supabase password
    Write-Host "Please enter your Supabase database password:" -ForegroundColor Yellow
    Write-Host "(Get it from: https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq/settings/database)" -ForegroundColor Gray
    $password = Read-Host "Password" -AsSecureString
    $passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

    if ([string]::IsNullOrWhiteSpace($passwordPlain)) {
        Write-Host "✗ Password cannot be empty" -ForegroundColor Red
        exit 1
    }

    # Create .env file
    Write-Host ""
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    $envContent = Get-Content "env-template-supabase.txt" -Raw
    $envContent = $envContent -replace "YOUR_SUPABASE_PASSWORD_HERE", $passwordPlain
    $envContent | Out-File -FilePath ".env" -Encoding UTF8 -NoNewline
    Write-Host "✓ .env file created" -ForegroundColor Green
}

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install --silent
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Root dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install root dependencies" -ForegroundColor Red
    exit 1
}

Set-Location backend
npm install --silent
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install backend dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}

# Run migrations
Write-Host ""
Write-Host "Running database migrations on Supabase..." -ForegroundColor Yellow
npm run migrate
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Migrations completed" -ForegroundColor Green
} else {
    Write-Host "✗ Migrations failed" -ForegroundColor Red
    Write-Host "Please check your Supabase password and connection" -ForegroundColor Yellow
    Set-Location ..
    exit 1
}

# Run seeds
Write-Host ""
Write-Host "Seeding database..." -ForegroundColor Yellow
npm run seed
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Database seeded" -ForegroundColor Green
} else {
    Write-Host "✗ Seeding failed" -ForegroundColor Red
}

Set-Location ..

# Success message
Write-Host ""
Write-Host "==================================" -ForegroundColor Green
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""
Write-Host "Your Supabase project is ready!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Supabase Dashboard:" -ForegroundColor Cyan
Write-Host "  https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq" -ForegroundColor White
Write-Host ""
Write-Host "Default Admin Credentials:" -ForegroundColor Cyan
Write-Host "  Email: admin@example.com" -ForegroundColor White
Write-Host "  Password: Admin@123" -ForegroundColor White
Write-Host ""
Write-Host "To start the backend server:" -ForegroundColor Cyan
Write-Host "  cd backend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "API will be available at: http://localhost:3001" -ForegroundColor Cyan
Write-Host "Health check: http://localhost:3001/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "View your data in Supabase Table Editor:" -ForegroundColor Yellow
Write-Host "  https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq/editor" -ForegroundColor White
Write-Host ""
Write-Host "See SETUP_WITH_SUPABASE.md for more details" -ForegroundColor Gray
Write-Host ""

