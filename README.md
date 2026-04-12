# Jalaram Motors — Car Dealership Platform

A full-stack car dealership web platform with a public-facing customer site, admin management panel, and REST API backend.

**Live:**
- Customer site: https://jm.agentictools.in
- Admin panel: https://jm-admin.agentictools.in
- API: https://jm-api.agentictools.in

---

## Architecture

```
Jalaram-Motors/
├── backend/          # Node.js + Express + TypeScript  (port 3001)
│   ├── src/
│   │   ├── modules/  # Auth, Products, Categories, Dealers, Users, EMI, Settings...
│   │   ├── common/   # Middleware, logger, DB, Redis
│   │   ├── database/ # Knex migrations & seeds
│   │   └── routes/
│   └── package.json
│
├── admin/            # Admin Panel — Next.js 14  (port 3002)
│   ├── app/dashboard/
│   └── components/
│
└── frontend/         # Customer Site — Next.js 14  (port 3000)
    ├── app/
    └── components/
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 18, Express, TypeScript, Knex.js |
| Database | PostgreSQL (local, same server) |
| Cache | Redis (optional) |
| Auth | JWT + refresh tokens |
| Frontend / Admin | Next.js 14 (App Router), Tailwind CSS, Axios |
| Process Manager | PM2 |
| Web Server | Nginx (reverse proxy + SSL termination) |
| SSL | Let's Encrypt (certbot) |
| DNS / CDN | Cloudflare |
| Server | AWS Lightsail (Ubuntu) — 13.206.20.172 |

---

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL running locally
- (Optional) Redis

### 1. Backend

```bash
cd backend
cp .env.example .env      # fill in DB_HOST, JWT_SECRET, etc.
npm install
npm run migrate
npm run seed
npm run dev               # http://localhost:3001
```

### 2. Admin Panel

```bash
cd admin
# .env.local already configured for localhost
npm install
npm run dev               # http://localhost:3002
```

### 3. Frontend

```bash
cd frontend
# .env.local already configured for localhost
npm install
npm run dev               # http://localhost:3000
```

**Default admin login:** `admin@example.com` / `Admin@123`

---

## Environment Variables

### Backend (`backend/.env`)

```env
NODE_ENV=development

# Database (local PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=carstore
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your-secret-key-minimum-32-chars
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# App
PORT=3001
APP_URL=http://localhost:3000
API_URL=http://localhost:3001
ADMIN_URL=http://localhost:3002
CORS_ORIGINS=http://localhost:3000,http://localhost:3002

# Default admin
DEFAULT_ADMIN_EMAIL=admin@example.com
DEFAULT_ADMIN_PASSWORD=Admin@123

# Optional
REDIS_URL=redis://localhost:6379
```

### Admin & Frontend (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

## Production Deployment

### Server Setup (one-time)

The server is an AWS Lightsail Ubuntu instance. Nginx is configured as a reverse proxy for all three apps, with SSL certificates from Let's Encrypt via certbot.

PM2 runs the apps as persistent background processes:

```bash
# App locations on server
/var/www/carstore/backend
/var/www/carstore/frontend
/var/www/carstore/admin
```

Nginx configs: `/etc/nginx/sites-available/`  
PM2 ecosystem file: `/var/www/carstore/ecosystem.config.js`

### Deploying a New Version

1. Push your changes to GitHub:

```bash
git add -A
git commit -m "your message"
git push origin main
```

2. SSH into the server and pull + rebuild:

```bash
ssh ubuntu@13.206.20.172
cd /var/www/carstore
git pull origin main

# Backend
cd backend
npm install
npm run build
pm2 restart backend

# Frontend
cd ../frontend
npm install
npm run build
pm2 restart frontend

# Admin
cd ../admin
npm install
npm run build
pm2 restart admin
```

3. Verify:

```bash
pm2 status
curl https://jm-api.agentictools.in/health
```

### Production Environment Variables

Set in `/var/www/carstore/backend/.env` on the server:

```env
NODE_ENV=production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=carstore
DB_USER=postgres
DB_PASSWORD=<server_db_password>
JWT_SECRET=<strong_secret>
PORT=3001
APP_URL=https://jm.agentictools.in
API_URL=https://jm-api.agentictools.in
ADMIN_URL=https://jm-admin.agentictools.in
CORS_ORIGINS=https://jm.agentictools.in,https://jm-admin.agentictools.in
DEFAULT_ADMIN_EMAIL=admin@example.com
DEFAULT_ADMIN_PASSWORD=Admin@123
```

Frontend/Admin `.env.local` on server:

```env
NEXT_PUBLIC_API_URL=https://jm-api.agentictools.in/api
```

---

## Features

### Customer Site
- Product catalog with search, filters, and pagination
- Product detail page with image gallery
- EMI calculator
- Enquiry / contact form
- Testimonials, hero banner, welcome popup
- Dynamic favicon from company logo
- SEO metadata + sitemap + robots.txt
- Fully responsive (mobile / tablet / desktop)

### Admin Panel
- JWT-based login (SUPER_ADMIN, ADMIN, USER roles)
- Product management with media upload & watermark
- Category management
- Dealer & showroom management
- User management
- Settings: company info, logo, social links, EMI config
- Carousel & testimonial managers
- Enquiry inbox

### Backend API
- RESTful API under `/api`
- JWT auth with refresh tokens
- Role-based access control
- Rate limiting (Cloudflare-aware via `CF-Connecting-IP`)
- Static media serving at `/media`
- Health check at `/health`

---

## Useful Commands

```bash
# Check running processes
pm2 status

# View logs
pm2 logs backend
pm2 logs frontend
pm2 logs admin

# Restart a service
pm2 restart backend

# Run DB migrations (from backend dir)
npm run migrate

# Seed default data
npm run seed

# Backend health check
curl https://jm-api.agentictools.in/health
```

---

## Repository

https://github.com/AadiGS/Jalaram-Motors

**Branch:** `main` — production-tracked  
**Last deployed:** April 2026
