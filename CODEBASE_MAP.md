# CarStore Codebase Mind Map

> Quick reference for navigating and modifying the project without re-reading source files.

---

## Project Overview

**Type:** Used car dealership catalog platform (Gujarat focus — "Jalaram Motors")  
**Architecture:** Monorepo with 3 apps + shared root  
**Deployment:** Vercel (frontend/admin) + Railway (backend)  
**DB:** PostgreSQL via Knex.js ORM  
**Cache:** Redis (optional, degrades gracefully)

---

## Port Map

| App | Port | Purpose |
|-----|------|---------|
| `admin` | 3000 | Admin dashboard (Next.js) |
| `backend` | 3001 | REST API (Express + TypeScript) |
| `frontend` | 3002 | Public-facing site (Next.js) |

---

## Root Level (`/`)

```
package.json          — Monorepo root; workspaces: backend, frontend, admin
docker-compose.yml    — Local dev containers (Postgres + Redis)
scripts/init-db.sql   — DB initialization SQL
env-template-supabase.txt — Example env vars for Supabase setup
start-all.ps1         — Windows: start all 3 apps
setup-local.ps1       — Windows: local setup script
setup-supabase.ps1    — Supabase-specific setup
Logo/                 — Brand logo assets
docs/DEVELOPMENT.md   — Developer guide
```

---

## Backend (`/backend/`)

**Stack:** Node.js + Express + TypeScript + Knex + PostgreSQL + Redis  
**Entry:** `src/main.ts`  
**Build:** `tsc` → `dist/`  
**Dev:** `ts-node-dev src/main.ts`

### Config (`src/config/`)
```
app.config.ts         — All env vars: ports, JWT, CORS, rate limits, features flags
database.config.ts    — DB connection config per environment
database.ts           — (alias/duplicate of knexfile setup)
```

### Common (`src/common/`)
```
database.ts           — Knex instance (export: db), testDatabaseConnection()
redis.ts              — Redis client, getRedisClient(), closeRedisConnection()
logger.ts             — Winston logger
types.ts              — ALL TypeScript interfaces/enums (MOST IMPORTANT FILE)
  → Enums: UserRole, OAuthScope, InventoryType, ProductVisibility,
           EnquiryStatus, MediaType, AttributeDataType, CategoryAttributeDataType
  → Interfaces: User, Dealer, Showroom, Product, Flag, Media, Enquiry,
                Customer, Category, CategoryAttribute, ProductAttribute,
                ApiResponse, PaginationParams, JWTPayload, AuthRequest
utils.ts              — Shared utility functions
```

### Middleware (`src/common/middleware/`)
```
auth.ts               — JWT verify middleware (populates req.user)
error-handler.ts      — Global error handler + 404 handler
rate-limit.ts         — Rate limiters: apiLimiter, authLimiter, publicLimiter, formLimiter
validate.ts           — express-validator wrapper
```

### Routes (`src/routes/`)
```
index.ts              — Mounts all module routes onto /api/*
  /api/auth           → authLimiter + auth.routes
  /api/admin-users    → admin-user.routes
  /api/categories     → publicLimiter + category.routes
  /api/products       → publicLimiter + product.routes
  /api/emi            → publicLimiter + emi.ts
  /api/ (dealers/showrooms) → publicLimiter + dealer.routes
  /api/enquiries      → formLimiter + enquiry.routes
  /api/testimonials   → formLimiter + testimonial.routes
  /api/users          → user.routes
  /api/flags          → flag.routes
  /api/settings       → settings.routes
emi.ts                — EMI calculator routes
```

### Modules (`src/modules/`)

Each module follows: `controller.ts` + `service.ts` + `routes.ts`

| Module | Routes file | Key endpoints |
|--------|-------------|---------------|
| **auth** | auth.routes.ts | POST /login, POST /refresh, POST /logout |
| **admin-users** | admin-user.routes.ts | CRUD for admin_users table |
| **categories** | category.routes.ts | GET/POST/PUT/DELETE categories + attributes |
| **products** | product.routes.ts | CRUD products, media, flags, likes |
| **dealers** | dealer.routes.ts | CRUD dealers + showrooms |
| **users** | user.routes.ts | CRUD regular users |
| **flags** | flag.routes.ts | CRUD product flags (badges) |
| **settings** | settings.routes.ts | Site settings, carousel, uploads |
| **testimonials** | testimonial.routes.ts | CRUD testimonials |
| **enquiries** | enquiry.routes.ts | Submit/manage customer enquiries |

#### Products sub-services
```
product.controller.ts         — Main CRUD
product-media.controller.ts   — Image/video upload (multer)
product-media.service.ts      — Media file handling
product-flag.controller.ts    — Assign flags to products
product-flag.service.ts       — Flag business logic
product-likes.controller.ts   — Like/unlike product
product-attribute.service.ts  — Product attribute values
```

#### Settings sub-controllers
```
settings.controller.ts  — Key-value settings (site name, colors, SMTP, etc.)
carousel.controller.ts  — Homepage carousel images
upload.controller.ts    — File upload endpoint
```

### Database (`src/database/`)
```
knexfile.ts             — Knex config (dev/test/production)
migrations/             — 60+ migration files (numbered 00001–20251226*)
  Key tables created:
  - users, admin_users
  - dealers, showrooms
  - categories, category_attributes
  - products, product_attributes, product_showrooms
  - media
  - flags (product badges)
  - customers, otp_verifications
  - enquiries
  - banner_configs, carousel_images
  - oauth_clients, access_tokens, refresh_tokens, oauth_audit
  - settings
  - testimonials
  - emi_configs, emi_banks (EMI calculator)
  - analytics_events, audit_logs, ip_blocks, profanity_reports
seeds/
  001_default_admin.ts  — Creates default admin user
  002_default_flags.ts  — Creates default product flags
```

### Models (`src/models/`)
```
EmiSettings.ts          — EMI settings model
```

### Media (`/backend/media/`)
Uploaded product images served statically at `/media/*`

---

## Frontend (`/frontend/`)

**Stack:** Next.js 14 + TypeScript + Tailwind CSS + Axios  
**Port:** 3002  
**Target:** Public visitors browsing cars

### App Router (`app/`)
```
layout.tsx              — Root layout: SEO metadata (Gujarat/used cars focused), ClientLayout wrapper
globals.css             — Global styles
page.tsx                — Homepage: hero search + categories + featured products
about/page.tsx          — About us page
contact/page.tsx        — Contact page
products/[id]/page.tsx  — Product detail page (car listing)
sitemap.ts              — Auto-generated sitemap for SEO
```

### Components (`components/`)
```
ClientLayout.tsx        — Wraps app with providers (QueryClient, etc.)
HeroSearch.tsx          — Homepage search bar with filters
Carousel.tsx            — Homepage image carousel
CategoryTree.tsx        — Category navigation/filter tree
ProductCard.tsx         — Car listing card (image + price + details)
DealerSelector.tsx      — Filter by dealer/showroom
EmiCalculatorPopup.tsx  — EMI calculator modal
EnquiryModal.tsx        — General enquiry form
ProductEnquiryModal.tsx — Product-specific enquiry form
MobileMenu.tsx          — Mobile nav menu
Footer.tsx              — Site footer
WatermarkedImage.tsx    — Image with watermark overlay
WelcomePopup.tsx        — First-visit popup
TestimonialCarousel.tsx — Customer testimonials slider
ErrorBoundary.tsx       — React error boundary
SEOHead.tsx             — Dynamic SEO meta tags
StructuredData.tsx      — JSON-LD structured data for Google
```

### Lib (`lib/`)
```
api.ts              — Axios instance: baseURL=NEXT_PUBLIC_API_URL (default: localhost:3001/api)
metadata.ts         — SEO metadata helpers
productLikes.ts     — Like/unlike logic (localStorage based)
settingsCache.ts    — Cache site settings from API
```

### Key env vars (frontend)
```
NEXT_PUBLIC_API_URL   — Backend API URL
```

---

## Admin (`/admin/`)

**Stack:** Next.js 14 + TypeScript + Tailwind CSS + Zustand + React Hook Form  
**Port:** 3000  
**Target:** Internal admin staff managing inventory

### App Router (`app/`)
```
layout.tsx                          — Root layout
page.tsx                            — Redirects to /dashboard
login/page.tsx                      — Admin login page

dashboard/
  layout.tsx                        — Dashboard shell with Sidebar
  page.tsx                          — Dashboard home: stats overview

  products/
    page.tsx                        — Products list (search, filter, paginate)
    new/page.tsx                    — Add new product form
    [id]/page.tsx                   — Edit product form (attributes, pricing, media, flags)
    [id]/media-tags/page.tsx        — Manage product images & tags

  categories/
    page.tsx                        — Category CRUD
    [id]/attributes/page.tsx        — Manage category attributes (fields per category)

  dealers/page.tsx                  — Dealer + Showroom CRUD
  users/page.tsx                    — User management (roles: ADMIN, BRANCH_USER, etc.)
  flags/page.tsx                    — Product flags/badges management

  settings/
    page.tsx                        — Site settings (name, logo, SMTP, watermark, carousel, testimonials, etc.)
    emi/page.tsx                    — EMI banks & configurations
```

### Components (`components/`)
```
Sidebar.tsx             — Desktop navigation sidebar
MobileSidebar.tsx       — Mobile navigation drawer
ProductMediaManager.tsx — Upload/reorder product images with drag & drop
ProductFlagManager.tsx  — Assign/remove flags from products
CarouselManager.tsx     — Homepage carousel image management
TestimonialManager.tsx  — Customer testimonials CRUD
WatermarkedImage.tsx    — Preview watermarked images
ResponsiveTable.tsx     — Mobile-responsive data table component
```

### Lib (`lib/`)
```
api.ts    — Axios instance + JWT interceptor (reads localStorage auth_token)
           + refresh token logic + auto-redirect to /login on 401
auth.ts   — Auth helper functions
```

### Store (`store/`)
```
authStore.ts  — Zustand store: user state, login/logout actions
               Listens to 'auth-logout' window event
```

### Key env vars (admin)
```
NEXT_PUBLIC_API_URL   — Backend API URL (default: localhost:3001/api)
```

---

## Authentication Flow

```
Admin Login:
  POST /api/auth/login → returns { token, refreshToken, user }
  Stored in localStorage: auth_token, refresh_token, user
  All admin API calls: Authorization: Bearer <token>
  On 401: auto-refresh via POST /api/auth/refresh
  On refresh fail: clear storage + redirect /login

User Roles (backend/src/common/types.ts):
  SUPER_ADMIN → full access
  ADMIN       → full access
  BUSINESS_USER → dealer-level access
  BRANCH_USER  → showroom-level access
  USER         → basic access
```

---

## Key Data Flows

### Product Listing (Public)
```
Frontend page.tsx / products/[id]/page.tsx
  → lib/api.ts (Axios)
  → GET /api/products?category=&dealer=&page=
  → backend: product.controller.ts → product.service.ts
  → PostgreSQL (products JOIN media JOIN categories JOIN dealers)
  → Returns: Product[] with images, attributes, flags
```

### EMI Calculator
```
Frontend EmiCalculatorPopup.tsx
  → GET /api/emi/banks → lists banks with logos & rates
  → GET /api/emi/configs → configurations
  → Calculated client-side
  Admin: dashboard/settings/emi/page.tsx manages banks/configs
```

### Enquiry Submission
```
Frontend: ProductEnquiryModal.tsx / EnquiryModal.tsx
  → POST /api/enquiries { name, phone, email, product_id, message }
  → formLimiter rate limit
  → enquiry.service.ts → saves to enquiries table
  → Sends email via Nodemailer (SMTP from settings)
  Admin: No dedicated enquiry page (managed via settings?)
```

### Image Upload
```
Admin: ProductMediaManager.tsx
  → POST /api/products/:id/media (multipart/form-data)
  → Multer saves to /backend/media/ folder
  → URL stored in media table
  → Served at backend:3001/media/<filename>
  → WatermarkedImage.tsx renders with CSS watermark overlay
```

---

## Settings System

Settings are key-value pairs stored in `settings` DB table.  
Admin manages via `dashboard/settings/page.tsx`.

Key settings groups:
- **Site**: name, logo, colors, tagline
- **SMTP**: host, port, user, pass (for enquiry emails)
- **Watermark**: text, position, opacity
- **Carousel**: managed via carousel_images table
- **Testimonials**: managed via testimonials table
- **Products per page**: listing pagination count
- **Price ranges**: filter ranges for the sidebar
- **Welcome popup**: first-visit popup content
- **EMI**: banks & rate configs via emi_configs, emi_banks tables

Frontend caches settings via `lib/settingsCache.ts`.

---

## Where To Make Common Changes

| Change | File(s) to edit |
|--------|----------------|
| Add new API endpoint | `backend/src/modules/<module>/{controller,service,routes}.ts` + register in `src/routes/index.ts` |
| Add DB column | New migration in `backend/src/database/migrations/` |
| Change product card UI | `frontend/components/ProductCard.tsx` |
| Change homepage layout | `frontend/app/page.tsx` |
| Change product detail page | `frontend/app/products/[id]/page.tsx` |
| Add admin page | `admin/app/dashboard/<name>/page.tsx` + add link in `admin/components/Sidebar.tsx` |
| Change site-wide SEO | `frontend/app/layout.tsx` (metadata export) |
| Change auth logic | `backend/src/modules/auth/auth.service.ts` + `backend/src/common/middleware/auth.ts` |
| Change email sending | `backend/src/modules/enquiries/enquiry.service.ts` (uses nodemailer) |
| Add new setting key | `backend/src/modules/settings/settings.service.ts` + admin UI in `admin/app/dashboard/settings/page.tsx` |
| Change rate limits | `backend/src/common/middleware/rate-limit.ts` |
| Change CORS origins | `backend/src/config/app.config.ts` → `cors.origins` |
| Update TypeScript types | `backend/src/common/types.ts` |

---

## Environment Variables Summary

### Backend `.env`
```
NODE_ENV=development
PORT=3001
DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
REDIS_URL
JWT_SECRET, JWT_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN
CORS_ORIGINS=http://localhost:3000,http://localhost:3002
DEFAULT_ADMIN_USERNAME, DEFAULT_ADMIN_PASSWORD, DEFAULT_ADMIN_EMAIL
APP_URL, API_URL, ADMIN_URL
SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (optional - in settings table)
```

### Frontend `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Admin `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

## Dev Commands

```bash
# From repo root (d:/Freelance projects/CarStore/CarStore/CarStore/)
npm run dev              # Start all 3 apps concurrently
npm run dev:backend      # Backend only (port 3001)
npm run dev:frontend     # Frontend only (port 3002)
npm run dev:admin        # Admin only (port 3000)

npm run db:migrate       # Run pending migrations
npm run db:seed          # Run seeds (default admin + flags)
npm run db:reset         # Rollback + migrate + seed

npm run build            # Build all 3 apps
npm run docker:up        # Start Postgres + Redis via Docker
```

---

## File Count Summary

```
backend/src/
  modules/    — 11 modules × ~3 files = ~33 files
  common/     — 7 files (database, redis, logger, types, utils, middleware×3)
  database/   — migrations (60+), seeds (2), knexfile
  config/     — 3 files
  routes/     — 2 files
  main.ts     — entry point

frontend/
  app/        — 7 pages/layouts
  components/ — 17 components
  lib/        — 4 utility files

admin/
  app/        — 13 pages/layouts (including nested)
  components/ — 8 components
  lib/        — 2 files
  store/      — 1 file (Zustand auth store)
```
