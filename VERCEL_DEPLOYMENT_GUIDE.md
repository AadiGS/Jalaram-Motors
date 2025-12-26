# Vercel Deployment Guide - Two Projects

## Overview

This guide covers deploying two separate Vercel projects:
1. **User-Facing Site** (Frontend) - Customer-facing car dealership website
2. **Admin Panel** - Internal management dashboard

## Prerequisites

- [Vercel Account](https://vercel.com/signup) (Free tier works)
- GitHub/GitLab/Bitbucket account (for Git integration)
- Backend API deployed and accessible (see Backend Deployment section)
- Domain name (optional but recommended)

## Architecture

```
┌─────────────────────────────────────────────────┐
│  Frontend (Vercel Project 1)                    │
│  https://your-site.vercel.app                   │
│  or https://yourdomain.com                      │
│  - Customer-facing website                      │
│  - Product listings, details                    │
│  - EMI calculator, enquiries                    │
└──────────────┬──────────────────────────────────┘
               │
               │ API Calls
               ▼
┌─────────────────────────────────────────────────┐
│  Backend API (Separate Server)                  │
│  https://api.yourdomain.com                     │
│  - Database operations                          │
│  - Authentication                               │
│  - File uploads                                 │
└──────────────┬──────────────────────────────────┘
               │
               │ API Calls
               ▼
┌─────────────────────────────────────────────────┐
│  Admin Panel (Vercel Project 2)                 │
│  https://admin-panel.vercel.app                 │
│  or https://admin.yourdomain.com                │
│  - Product management                           │
│  - Category management                          │
│  - User management, settings                    │
└─────────────────────────────────────────────────┘
```

## Step 1: Prepare Your Repository

### Option A: Monorepo (Recommended)
Keep current structure with separate Vercel projects pointing to different directories.

```
CarStore/
├── admin/           ← Vercel Project 1
├── frontend/        ← Vercel Project 2
├── backend/         ← Deploy separately
└── ...
```

### Option B: Separate Repositories
Split into 3 repositories (more management overhead).

We'll use **Option A** in this guide.

## Step 2: Deploy Backend API First

⚠️ **Important:** Deploy backend before Vercel deployments, as both frontend and admin need the API URL.

### Backend Deployment Options:

#### Option 1: Railway.app (Easiest)
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Navigate to backend
cd backend

# Initialize and deploy
railway init
railway up
```

#### Option 2: Render.com
1. Go to [Render.com](https://render.com)
2. New → Web Service
3. Connect repository
4. Configure:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm run start:prod`
   - Add environment variables

#### Option 3: DigitalOcean App Platform
1. Go to DigitalOcean → Apps
2. Create App → From GitHub
3. Select backend directory
4. Configure environment variables

#### Option 4: AWS EC2 / VPS
See separate deployment guide.

### Backend Environment Variables
Set these on your backend hosting:
```bash
DB_HOST=your-database-host
DB_PORT=5432
DB_NAME=carstore
DB_USER=postgres
DB_PASSWORD=your-password
JWT_SECRET=your-strong-secret-32-chars-minimum
APP_URL=https://yourdomain.com
API_URL=https://api.yourdomain.com
ADMIN_URL=https://admin.yourdomain.com
CORS_ORIGINS=https://yourdomain.com,https://admin.yourdomain.com
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket
```

Once backend is deployed, note the API URL (e.g., `https://api.yourdomain.com`)

## Step 3: Deploy Frontend (User-Facing Site)

### 3.1 Push Code to Git

```bash
cd /path/to/CarStore
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 3.2 Import to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your Git repository
4. **Configure Project:**
   - **Project Name:** `carstore-frontend` (or your choice)
   - **Framework Preset:** Next.js (auto-detected)
   - **Root Directory:** `frontend` ⚠️ **IMPORTANT**
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `.next` (default)
   - **Install Command:** `npm install` (default)

### 3.3 Environment Variables

Click **Environment Variables** and add:

| Key | Value | Environment |
|-----|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://api.yourdomain.com/api` | Production, Preview, Development |
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` | Production |
| `NEXT_PUBLIC_SITE_URL` | `https://carstore-frontend.vercel.app` | Preview, Development |

**Important Notes:**
- ✅ Variables starting with `NEXT_PUBLIC_` are exposed to the browser
- ✅ Set for all environments (Production, Preview, Development)
- ✅ Use your actual backend API URL from Step 2

### 3.4 Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build
3. Your site will be available at: `https://your-project.vercel.app`

### 3.5 Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your domain: `yourdomain.com`
3. Configure DNS:
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   ```
4. Wait for DNS propagation (5-60 minutes)

## Step 4: Deploy Admin Panel

### 4.1 Import Second Project

1. Go back to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"** again
3. Import the **same** Git repository
4. **Configure Project:**
   - **Project Name:** `carstore-admin` (or your choice)
   - **Framework Preset:** Next.js (auto-detected)
   - **Root Directory:** `admin` ⚠️ **IMPORTANT**
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `.next` (default)
   - **Install Command:** `npm install` (default)

### 4.2 Environment Variables

Click **Environment Variables** and add:

| Key | Value | Environment |
|-----|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://api.yourdomain.com/api` | Production, Preview, Development |

### 4.3 Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build
3. Your admin panel will be available at: `https://your-admin.vercel.app`

### 4.4 Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add subdomain: `admin.yourdomain.com`
3. Configure DNS:
   ```
   Type: CNAME
   Name: admin
   Value: cname.vercel-dns.com
   ```

## Step 5: Update Backend CORS

After deployments, update backend CORS to allow your Vercel URLs:

```bash
# Backend .env
CORS_ORIGINS=https://yourdomain.com,https://admin.yourdomain.com,https://carstore-frontend.vercel.app,https://carstore-admin.vercel.app
```

Restart backend server.

## Step 6: Update Code Placeholders

Now that you have domains, update code files (see DOMAIN_CONFIGURATION_GUIDE.md):

1. **frontend/public/robots.txt** - Update sitemap URL
2. **frontend/components/StructuredData.tsx** - Update schema URLs
3. **frontend/app/layout.tsx** - Add Google verification

Then commit and push - Vercel will auto-deploy.

## Verification Checklist

### Frontend Deployment
- [ ] Site loads: `https://yourdomain.com` or `https://your-project.vercel.app`
- [ ] Products display correctly
- [ ] Search works
- [ ] EMI calculator shows
- [ ] Enquiry form submits
- [ ] Images load correctly
- [ ] No console errors

### Admin Deployment
- [ ] Admin panel loads: `https://admin.yourdomain.com` or `https://your-admin.vercel.app`
- [ ] Login works with default credentials
- [ ] Dashboard displays
- [ ] Can create/edit products
- [ ] Can manage categories
- [ ] File uploads work
- [ ] No console errors

### Backend API
- [ ] Health check: `https://api.yourdomain.com/api/health`
- [ ] CORS allows frontend and admin
- [ ] Database connected
- [ ] Migrations run
- [ ] Seeds created default admin

## Troubleshooting

### Build Fails with "Module not found"
**Solution:** Check Root Directory is set correctly (`frontend` or `admin`)

### Environment Variables Not Working
**Solution:** 
1. Ensure variables start with `NEXT_PUBLIC_`
2. Redeploy after adding variables
3. Check variable names match exactly

### CORS Error
**Solution:** Update backend `CORS_ORIGINS` to include Vercel URLs:
```bash
CORS_ORIGINS=https://your-frontend.vercel.app,https://your-admin.vercel.app
```

### Images Not Loading
**Solution:** 
1. Check backend file upload service is working
2. Verify S3 credentials if using AWS
3. Check image URLs in API responses

### API Calls Fail
**Solution:**
1. Verify `NEXT_PUBLIC_API_URL` is correct
2. Check backend is accessible
3. Check network tab in browser DevTools
4. Verify backend CORS configuration

### Build Succeeds but Page Shows 404
**Solution:** Check Next.js routing - Vercel serves `/` from `app/page.tsx`

## Continuous Deployment

Vercel automatically deploys on every push:

- **Push to `main` branch** → Production deployment
- **Push to other branches** → Preview deployment
- **Pull Requests** → Preview deployment with unique URL

### Deployment Workflow

```bash
# Make changes locally
git add .
git commit -m "Update feature X"
git push origin main

# Vercel automatically:
# 1. Detects push
# 2. Builds both projects (frontend & admin)
# 3. Deploys to production
# 4. Notifies you via email/Slack
```

## Environment-Specific Deployments

### Production
- Domain: `https://yourdomain.com`, `https://admin.yourdomain.com`
- Branch: `main`
- Environment: Production variables

### Staging (Preview)
- Domain: Auto-generated (e.g., `project-git-staging-user.vercel.app`)
- Branch: `staging`
- Environment: Preview variables

### Development
- Domain: Auto-generated preview URLs
- Branch: Feature branches
- Environment: Development variables

## Cost Estimation

### Vercel Free Tier (Hobby)
- ✅ 100 GB bandwidth/month
- ✅ Unlimited deployments
- ✅ 100 serverless function invocations/day
- ✅ 2 concurrent builds
- ✅ Perfect for small-medium traffic

### When to Upgrade to Pro ($20/month)
- More than 100 GB bandwidth
- Need more concurrent builds
- Password-protected deployments
- Advanced analytics

### Backend Hosting Costs
- Railway.app: $5/month (Starter)
- Render.com: $7/month (Starter)
- DigitalOcean: $12/month (Basic Droplet)
- AWS: ~$10-50/month (varies)

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env.local` files
- ✅ Use Vercel's encrypted environment variables
- ✅ Rotate secrets regularly

### 2. Domain Configuration
- ✅ Enable HTTPS (automatic with Vercel)
- ✅ Use custom domains (more professional)
- ✅ Enable Vercel's DDoS protection

### 3. Backend Security
- ✅ Enable CORS only for your domains
- ✅ Use strong JWT secrets
- ✅ Implement rate limiting (already configured)
- ✅ Regular security updates

### 4. Admin Panel
- ✅ Use subdomain (admin.yourdomain.com)
- ✅ Change default admin password immediately
- ✅ Consider adding IP whitelist (backend level)

## Monitoring

### Vercel Analytics (Free)
1. Go to Project → Analytics
2. View page views, performance, errors

### Custom Monitoring
- Use Sentry for error tracking
- Use LogRocket for session replay
- Use Google Analytics for user behavior

## Backup Strategy

1. **Database Backups:** Automated daily backups on hosting provider
2. **Git Repository:** All code versioned in Git
3. **Environment Variables:** Document in secure location
4. **Media Files:** S3 has versioning enabled

## Rollback Procedure

If deployment breaks:

1. Go to Vercel Dashboard → Deployments
2. Find last working deployment
3. Click "..." → Promote to Production
4. Instant rollback (< 30 seconds)

## Quick Reference

### Frontend Deployment
```bash
Project: carstore-frontend
Root: frontend
Env: NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL
Domain: yourdomain.com
```

### Admin Deployment
```bash
Project: carstore-admin
Root: admin
Env: NEXT_PUBLIC_API_URL
Domain: admin.yourdomain.com
```

### Common Commands
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from CLI
cd frontend && vercel
cd admin && vercel

# View logs
vercel logs

# List deployments
vercel ls
```

## Support Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Vercel Discord Community](https://vercel.com/discord)

## Summary

✅ **Two separate Vercel projects** from same repository  
✅ **Automatic deployments** on Git push  
✅ **Custom domains** for professional URLs  
✅ **Environment variables** for configuration  
✅ **Free tier** sufficient for most use cases  
✅ **Global CDN** for fast performance  
✅ **HTTPS** and security by default  

Your application is now production-ready for Vercel deployment!
