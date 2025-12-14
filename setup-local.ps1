# Local Development Setup Script for Windows
# Run this script to set up the project without Docker

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Catalog Site - Local Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is installed
Write-Host "Checking for PostgreSQL..." -ForegroundColor Yellow
$pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
if ($pgService) {
    Write-Host "✓ PostgreSQL found" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL not found" -ForegroundColor Red
    Write-Host "Please install PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    Write-Host "See SETUP_WITHOUT_DOCKER.md for detailed instructions" -ForegroundColor Yellow
    exit 1
}

# Check if Redis is installed
Write-Host "Checking for Redis..." -ForegroundColor Yellow
$redisService = Get-Service -Name "Redis" -ErrorAction SilentlyContinue
if ($redisService) {
    Write-Host "✓ Redis found" -ForegroundColor Green
} else {
    Write-Host "⚠ Redis not found (optional for basic development)" -ForegroundColor Yellow
    Write-Host "Download from: https://github.com/microsoftarchive/redis/releases" -ForegroundColor Yellow
}

# Create .env file if it doesn't exist
Write-Host ""
Write-Host "Creating .env file..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
} else {
    Copy-Item "backend\.env.example" -Destination ".env"
    Write-Host "✓ .env file created from template" -ForegroundColor Green
    Write-Host "⚠ Please update database credentials in .env if needed" -ForegroundColor Yellow
}

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Root dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install root dependencies" -ForegroundColor Red
    exit 1
}

Set-Location backend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install backend dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Set-Location ..

# Run migrations
Write-Host ""
Write-Host "Running database migrations..." -ForegroundColor Yellow
Write-Host "Make sure PostgreSQL is running and database 'catalog_db' exists!" -ForegroundColor Yellow
Write-Host "Press any key to continue or Ctrl+C to cancel..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Set-Location backend
npm run migrate
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Migrations completed" -ForegroundColor Green
} else {
    Write-Host "✗ Migrations failed" -ForegroundColor Red
    Write-Host "Please create the database manually:" -ForegroundColor Yellow
    Write-Host "  psql -U postgres" -ForegroundColor Cyan
    Write-Host "  CREATE DATABASE catalog_db;" -ForegroundColor Cyan
    Write-Host "  CREATE USER catalog_user WITH PASSWORD 'changeme';" -ForegroundColor Cyan
    Write-Host "  GRANT ALL PRIVILEGES ON DATABASE catalog_db TO catalog_user;" -ForegroundColor Cyan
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
Write-Host "See QUICK_START.md for API testing examples" -ForegroundColor Yellow
Write-Host ""

