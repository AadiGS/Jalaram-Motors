# Development Guide

## Prerequisites

- Node.js 18+ or Python 3.11+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose (recommended)

## Initial Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd catalog-site
npm install
```

### 2. Environment Configuration

```bash
cp .env.example .env
# Edit .env with your local configuration
```

### 3. Start Infrastructure

```bash
# Start PostgreSQL, Redis, and MinIO
npm run docker:up

# Check logs
npm run docker:logs
```

### 4. Database Setup

```bash
# Run migrations
npm run db:migrate

# Seed default admin and test data
npm run db:seed
```

### 5. Start Development Servers

```bash
# Start all services (backend, frontend, admin)
npm run dev

# Or start individually
npm run dev:backend
npm run dev:frontend
npm run dev:admin
```

## Project Structure

```
catalog-site/
├── backend/              # API server (Express/NestJS)
│   ├── src/
│   │   ├── modules/      # Feature modules
│   │   │   ├── auth/
│   │   │   ├── categories/
│   │   │   ├── products/
│   │   │   ├── oauth/
│   │   │   └── marketing/
│   │   ├── common/       # Shared utilities
│   │   ├── config/       # Configuration
│   │   └── database/     # Migrations & seeds
│   └── tests/
├── frontend/             # Public site (Next.js)
├── admin/                # Admin panel (Next.js)
└── infrastructure/       # IaC & deployment
```

## Development Workflow

### Adding a New Feature

1. Reference `Project.md` for specifications
2. Create feature branch: `git checkout -b feature/feature-name`
3. Implement following the phased plan
4. Write tests
5. Submit PR with Project.md section references

### Database Migrations

```bash
# Create new migration
npm run migrate:make migration_name

# Run migrations
npm run db:migrate

# Rollback last migration
npm run migrate:rollback

# Reset database (caution: destroys data)
npm run db:reset
```

### Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:cov

# Run specific test suite
cd backend && npm test -- auth.test.ts

# Watch mode
npm run test:watch
```

### Code Quality

```bash
# Lint all code
npm run lint

# Format code
cd backend && npm run format
```

## API Development

### Creating a New Endpoint

1. Define route in appropriate module
2. Implement controller with validation
3. Add OAuth scope requirements (refer Project.md §6)
4. Add rate limiting if needed
5. Write tests
6. Update API documentation

### OAuth Scopes

Refer to `Project.md` Section 6 for scope definitions:
- `products.read` - Read product data
- `products.marketing` - Access marketing API
- `banners.read` - Read banner data
- `enquiries.write` - Submit enquiries
- `admin.*` - Admin operations

### Rate Limiting

Configure per-endpoint in middleware:

```typescript
import { rateLimiter } from '@common/middleware/rate-limiter';

router.get('/api/marketing/sponsored', 
  rateLimiter({ maxRequests: 10, windowMs: 60000 }),
  marketingController.getSponsored
);
```

## Common Tasks

### Adding a New Database Table

1. Create migration: `npm run migrate:make create_table_name`
2. Define schema in migration file
3. Run migration: `npm run db:migrate`
4. Create model/repository in appropriate module
5. Update seed data if needed

### Implementing OAuth Client

1. Register client in Admin UI (or via seed)
2. Obtain client_id and client_secret
3. Request token:
```bash
curl -X POST http://localhost:3001/api/oauth/token \
  -H "Content-Type: application/json" \
  -d '{
    "grant_type": "client_credentials",
    "client_id": "your-client-id",
    "client_secret": "your-client-secret",
    "scope": "products.marketing"
  }'
```
4. Use token in subsequent requests:
```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:3001/api/marketing/sponsored?count=5
```

## Debugging

### Backend

- VS Code: Use launch configuration in `.vscode/launch.json`
- Logs: Check console or `logs/app.log`
- Database: Connect via `psql` or GUI tool (credentials in `.env`)

### Frontend/Admin

- React DevTools browser extension
- Next.js debug mode: `DEBUG=* npm run dev`

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check connection
psql -h localhost -U catalog_user -d catalog_db

# Reset database
npm run db:reset
```

### Redis Connection Issues

```bash
# Check if Redis is running
docker ps | grep redis

# Test connection
redis-cli ping
```

### Port Already in Use

```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

## References

- **Project Specification**: `Project.md`
- **API Documentation**: http://localhost:3001/api/docs
- **Admin Panel**: http://localhost:3002
- **Public Site**: http://localhost:3000

## Support

For questions or issues, contact the development team or refer to `Project.md`.

