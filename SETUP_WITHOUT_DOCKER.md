# Setup Without Docker

If you don't have Docker installed, you can run the project by installing PostgreSQL and Redis locally on Windows.

## Option 1: Install Services Locally (Recommended)

### Step 1: Install PostgreSQL

1. **Download PostgreSQL 14+**
   - Visit: https://www.postgresql.org/download/windows/
   - Download and run the installer
   - During installation:
     - Set password for postgres user (remember this!)
     - Port: 5432 (default)
     - Install pgAdmin (optional GUI tool)

2. **Create Database**
   ```powershell
   # Open PowerShell as Administrator
   # Login to PostgreSQL
   psql -U postgres
   
   # In psql prompt:
   CREATE DATABASE catalog_db;
   CREATE USER catalog_user WITH PASSWORD 'changeme';
   GRANT ALL PRIVILEGES ON DATABASE catalog_db TO catalog_user;
   \q
   ```

### Step 2: Install Redis

1. **Download Redis for Windows**
   - Visit: https://github.com/microsoftarchive/redis/releases
   - Download `Redis-x64-3.2.100.msi`
   - Run installer (use default settings)
   - Redis will start automatically as a Windows service

2. **Verify Redis**
   ```powershell
   redis-cli ping
   # Should return: PONG
   ```

### Step 3: Update Environment Variables

Edit `.env` file in the root directory:

```env
# Database (local PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=catalog_db
DB_USER=catalog_user
DB_PASSWORD=changeme
DB_SSL=false

# Redis (local)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Storage (use local filesystem for now)
STORAGE_PROVIDER=local
STORAGE_PATH=./uploads

# Disable features that need external services
FEATURE_OTP_VERIFICATION=false
OTP_PROVIDER=mock
```

### Step 4: Run Migrations

```powershell
cd backend
npm run migrate
npm run seed
cd ..
```

### Step 5: Start Backend

```powershell
cd backend
npm run dev
```

The API will be available at **http://localhost:3001**

---

## Option 2: Use Cloud Services (Alternative)

### Use Free Cloud Databases

1. **PostgreSQL**: 
   - ElephantSQL (free tier): https://www.elephantsql.com/
   - Supabase (free tier): https://supabase.com/
   - Neon (free tier): https://neon.tech/

2. **Redis**:
   - Redis Cloud (free tier): https://redis.com/try-free/
   - Upstash (free tier): https://upstash.com/

3. **Update `.env`** with cloud connection strings

---

## Option 3: Install Docker Desktop (Future)

If you want to use Docker later:

1. **Download Docker Desktop for Windows**
   - Visit: https://www.docker.com/products/docker-desktop/
   - Download and install
   - Restart your computer
   - Enable WSL 2 if prompted

2. **After Docker is installed**, run:
   ```powershell
   docker-compose up -d
   ```

---

## Troubleshooting

### PostgreSQL Connection Issues

```powershell
# Check if PostgreSQL is running
Get-Service -Name postgresql*

# Start PostgreSQL service
Start-Service postgresql-x64-14

# Test connection
psql -h localhost -U catalog_user -d catalog_db
```

### Redis Connection Issues

```powershell
# Check if Redis is running
Get-Service -Name Redis

# Start Redis service
Start-Service Redis

# Test connection
redis-cli ping
```

### Port Already in Use

```powershell
# Find process using port 3001
netstat -ano | findstr :3001

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

---

## Quick Test

After setup, test the API:

```powershell
# Health check
curl http://localhost:3001/health

# Login
curl -X POST http://localhost:3001/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@example.com","password":"Admin@123"}'
```

---

## Next Steps

Once services are running:
1. Follow `QUICK_START.md` from Step 4 onwards
2. Test authentication and category endpoints
3. Continue with project development

---

## Need Help?

- PostgreSQL docs: https://www.postgresql.org/docs/
- Redis docs: https://redis.io/docs/
- Check `IMPLEMENTATION_STATUS.md` for current progress

