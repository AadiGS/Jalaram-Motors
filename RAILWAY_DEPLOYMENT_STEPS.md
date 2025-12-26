# Railway Backend Deployment - Quick Guide

## Your Railway Project
**Project:** Jalaram Motors  
**URL:** https://railway.com/project/6ef743cb-cdf1-488c-97e6-7afdd122e639  
**Database:** PostgreSQL ✅ Added

## Step-by-Step Deployment

### 1. Deploy Backend from GitHub

1. Go to Railway Dashboard: https://railway.com/project/6ef743cb-cdf1-488c-97e6-7afdd122e639
2. Click **"+ New"** button
3. Select **"GitHub Repo"**
4. Choose: **gmsomaiya/CarStore**
5. **Important:** Set **Root Directory** to `backend`
6. Click **"Deploy"**

### 2. Configure Environment Variables

After deployment starts, click on your backend service → **Variables** tab:

#### Required Variables (Copy-Paste These):

```bash
# Node Environment
NODE_ENV=production

# Database (Railway auto-provides these - reference them)
DATABASE_URL=${{Postgres.DATABASE_URL}}
DB_HOST=${{Postgres.PGHOST}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}

# JWT Secret (CHANGE THIS!)
JWT_SECRET=jalaram-motors-super-secret-jwt-key-2024-change-this

# Application URLs (Will update after deployment)
APP_URL=https://your-frontend.vercel.app
API_URL=${{RAILWAY_PUBLIC_DOMAIN}}
ADMIN_URL=https://your-admin.vercel.app

# CORS Origins (Will update after Vercel deployment)
CORS_ORIGINS=https://your-frontend.vercel.app,https://your-admin.vercel.app

# Default Admin
DEFAULT_ADMIN_EMAIL=admin@jalaramotors.com
DEFAULT_ADMIN_PASSWORD=Admin@123
```

### 3. Enable Public Domain

1. In your backend service → **Settings** tab
2. Scroll to **Networking**
3. Click **"Generate Domain"**
4. Copy the generated URL (e.g., `backend-production-xxx.up.railway.app`)

### 4. Run Database Migrations

After deployment completes:

#### Option A: Using Railway CLI (Recommended)
```bash
# From your local backend directory
cd backend

# Link to Railway service
railway link

# Run migrations
railway run npm run migrate

# Seed default data
railway run npm run seed
```

#### Option B: Add to Deploy Command
1. Go to backend service → **Settings** → **Deploy**
2. Set **Build Command:** `npm install && npm run build`
3. Set **Start Command:** `npm run migrate && npm run seed && npm run start:prod`

⚠️ **Note:** Option B runs migrations on every deploy (safe but slower)

### 5. Update CORS After Deployment

After you get your Railway backend URL:

1. Go to backend service → **Variables**
2. Update these:
   ```bash
   API_URL=https://backend-production-xxx.up.railway.app
   CORS_ORIGINS=http://localhost:3000,http://localhost:3002,https://your-frontend.vercel.app,https://your-admin.vercel.app
   ```
3. Redeploy (automatic after variable change)

### 6. Optional: AWS S3 for File Uploads

If you want file uploads to work in production:

```bash
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=jalaram-motors-uploads
```

## Current Status Checklist

- [x] Railway CLI installed
- [x] Logged in to Railway
- [x] Project "Jalaram Motors" created
- [x] PostgreSQL database added
- [ ] Backend service deployed from GitHub
- [ ] Environment variables configured
- [ ] Public domain generated
- [ ] Database migrations run
- [ ] Default admin seeded
- [ ] Test API health endpoint

## Testing Deployment

Once deployed:

```bash
# Test health endpoint
curl https://your-backend-url.up.railway.app/health

# Expected response:
{
  "status": "ok",
  "timestamp": "2025-12-26T...",
  "environment": "production",
  "version": "1.0.0"
}

# Test API
curl https://your-backend-url.up.railway.app/api/health
```

## Troubleshooting

### Build Fails
- **Check:** Root directory is set to `backend`
- **Check:** Build command is correct
- **Fix:** Settings → Build Command: `npm install && npm run build`

### Database Connection Fails
- **Check:** Database environment variables are set
- **Check:** `${{Postgres.DATABASE_URL}}` references are correct
- **Fix:** Re-link database in service settings

### Migrations Don't Run
- **Option 1:** Run manually with `railway run npm run migrate`
- **Option 2:** Add to start command
- **Check:** Database is accessible

### CORS Errors
- **Check:** `CORS_ORIGINS` includes your frontend URLs
- **Update:** Add all domains (localhost for dev, Vercel URLs for prod)

## Next Steps After Backend is Live

1. **Copy Backend URL** (e.g., `https://backend-production-xxx.up.railway.app`)
2. **Deploy Frontend to Vercel:**
   - Set `NEXT_PUBLIC_API_URL` to your Railway backend URL
3. **Deploy Admin to Vercel:**
   - Set `NEXT_PUBLIC_API_URL` to your Railway backend URL
4. **Update Backend CORS:**
   - Add Vercel URLs to `CORS_ORIGINS`
5. **Test end-to-end:**
   - Frontend can fetch products
   - Admin can login
   - API responds correctly

## Cost Estimate

**Railway Free Trial:** $5 credit  
**After Trial:**
- PostgreSQL: ~$5/month (500MB)
- Backend Service: ~$5/month (512MB RAM)
- **Total: ~$10/month**

**Tip:** Free tier includes $5/month credit, so effectively ~$5/month

---

**Your Railway Project:** https://railway.com/project/6ef743cb-cdf1-488c-97e6-7afdd122e639
