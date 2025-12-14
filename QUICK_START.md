# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..
```

### Step 2: Start Infrastructure

```bash
# Start PostgreSQL, Redis, and MinIO
npm run docker:up

# Wait 10 seconds for services to be ready
```

### Step 3: Setup Database

```bash
# Run migrations
cd backend
npm run migrate

# Seed default data (admin user + flags)
npm run seed
cd ..
```

### Step 4: Start Backend

```bash
# Start development server
npm run dev:backend
```

The API will be available at **http://localhost:3001**

---

## 🔐 Default Credentials

**Super Admin**:
- Email: `admin@example.com`
- Password: `Admin@123`

⚠️ **Change this password immediately after first login!**

---

## 📡 Test the API

### 1. Health Check

```bash
curl http://localhost:3001/health
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin@123"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "name": "Super Admin",
      "email": "admin@example.com",
      "role": "SUPER_ADMIN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

### 3. Create a Category (Authenticated)

```bash
# Save the token from login response
TOKEN="your-token-here"

curl -X POST http://localhost:3001/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Cars",
    "description": "Automobile products",
    "active": true
  }'
```

### 4. Get All Categories

```bash
curl http://localhost:3001/api/categories
```

---

## 📋 Available Endpoints

### Authentication (`/api/auth`)
- `POST /login` - Login with email/password
- `POST /refresh` - Refresh access token
- `POST /change-password` - Change password (authenticated)
- `GET /profile` - Get user profile (authenticated)

### Categories (`/api/categories`)
- `GET /` - List all categories
- `GET /:id` - Get category by ID
- `GET /slug/:slug` - Get category by slug
- `GET /:id/children` - Get category with children
- `POST /` - Create category (admin only)
- `PUT /:id` - Update category (admin only)
- `DELETE /:id` - Delete category (admin only)

---

## 🛠️ Development Commands

```bash
# Start all services
npm run dev

# Start only backend
npm run dev:backend

# Run migrations
cd backend && npm run migrate

# Rollback last migration
cd backend && npm run migrate:rollback

# Create new migration
cd backend && npm run migrate:make migration_name

# Seed database
cd backend && npm run seed

# Reset database (⚠️ destroys all data)
cd backend && npm run db:reset

# Run tests
npm test

# Lint code
npm run lint

# View Docker logs
npm run docker:logs

# Stop Docker services
npm run docker:down
```

---

## 🗄️ Database Access

### PostgreSQL

```bash
# Connect via psql
psql -h localhost -U catalog_user -d catalog_db
# Password: changeme

# Or use any GUI tool:
# Host: localhost
# Port: 5432
# Database: catalog_db
# User: catalog_user
# Password: changeme
```

### Redis

```bash
# Connect via redis-cli
redis-cli

# Test connection
> PING
PONG
```

### MinIO (S3-compatible storage)

- Console: http://localhost:9001
- Username: `minioadmin`
- Password: `minioadmin`

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port 3001
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Redis Connection Failed

```bash
# Check if Redis is running
docker ps | grep redis

# Restart Redis
docker-compose restart redis
```

### Migration Errors

```bash
# Reset database and re-run migrations
cd backend
npm run db:reset
```

---

## 📚 Next Steps

1. **Change Default Password**
   ```bash
   curl -X POST http://localhost:3001/api/auth/change-password \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "oldPassword": "Admin@123",
       "newPassword": "YourNewSecurePassword123!"
     }'
   ```

2. **Create More Categories**
   - Cars
   - Accessories
   - Insurance
   - Services

3. **Add Attribute Definitions** (coming in next phase)

4. **Create Products** (coming in next phase)

---

## 📖 Documentation

- **Project Specification**: `Project.md`
- **Implementation Status**: `IMPLEMENTATION_STATUS.md`
- **Development Guide**: `docs/DEVELOPMENT.md`
- **README**: `README.md`

---

## 🆘 Support

For issues or questions:
1. Check `IMPLEMENTATION_STATUS.md` for current progress
2. Review `Project.md` for specifications
3. Check Docker logs: `npm run docker:logs`
4. Review backend logs in console

---

**Happy Coding! 🎉**

