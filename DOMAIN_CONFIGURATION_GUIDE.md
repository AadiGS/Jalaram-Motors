# Domain Configuration Guide

## Overview

This guide lists all locations where you need to update placeholder URLs once you acquire your domain.

## Required Actions After Domain Acquisition

### 1. Environment Variables (Priority: CRITICAL)

These MUST be set before deployment:

#### Backend `.env`
```bash
# Replace yourdomain.com with your actual domain
APP_URL=https://yourdomain.com
API_URL=https://api.yourdomain.com  # or https://yourdomain.com/api
ADMIN_URL=https://admin.yourdomain.com
CORS_ORIGINS=https://admin.yourdomain.com,https://yourdomain.com

# Optional: Custom admin email
DEFAULT_ADMIN_EMAIL=admin@yourdomain.com  # Change from admin@example.com
```

#### Frontend `.env.local`
```bash
# Replace yourdomain.com with your actual domain
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

#### Admin `.env.local`
```bash
# Replace yourdomain.com with your actual domain
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

---

### 2. Code Files (Priority: HIGH)

#### 📄 `frontend/public/robots.txt`
**Line 8:**
```txt
# CURRENT:
Sitemap: https://www.yoursite.com/sitemap.xml

# CHANGE TO:
Sitemap: https://www.yourdomain.com/sitemap.xml
```

**How to update:**
```bash
# Edit the file
vim frontend/public/robots.txt

# Or use sed
sed -i '' 's/yoursite\.com/yourdomain.com/g' frontend/public/robots.txt
```

---

#### 📄 `frontend/components/StructuredData.tsx`
**Lines 63, 65, 118, 125, 141:**

Replace all instances of `https://www.yoursite.com` with your actual domain.

**Current placeholders:**
```typescript
"@id": "https://www.yoursite.com",
"url": "https://www.yoursite.com",
"urlTemplate": "https://www.yoursite.com/?search={search_term_string}"
"item": "https://www.yoursite.com"
```

**How to update:**
```bash
# Find and replace
sed -i '' 's|https://www.yoursite.com|https://www.yourdomain.com|g' \
  frontend/components/StructuredData.tsx
```

**Or manually edit these sections:**

1. **Organization Schema (Line 63, 65):**
```typescript
{
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  "@id": "https://www.yourdomain.com",  // ← UPDATE
  "name": settings.site_name,
  "url": "https://www.yourdomain.com",  // ← UPDATE
  // ... rest
}
```

2. **Website Schema (Line 118, 125):**
```typescript
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": settings.site_name,
  "url": "https://www.yourdomain.com",  // ← UPDATE
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://www.yourdomain.com/?search={search_term_string}"  // ← UPDATE
    }
  }
}
```

3. **Breadcrumb Schema (Line 141):**
```typescript
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [{
    "@type": "ListItem",
    "position": 1,
    "name": "Used Cars Gujarat",
    "item": "https://www.yourdomain.com"  // ← UPDATE
  }]
}
```

---

#### 📄 `frontend/lib/metadata.ts`
**Line 93:**

**Current:**
```typescript
alternates: {
  canonical: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.yoursite.com',
},
```

**Already configured correctly!** ✅
- Uses environment variable `NEXT_PUBLIC_SITE_URL`
- Only uses `yoursite.com` as fallback
- No action needed (will use env variable)

---

#### 📄 `frontend/app/layout.tsx`
**Line 65-66:**

**Current:**
```typescript
verification: {
  google: "your-google-verification-code",
},
```

**Action required:**
1. Register your site with [Google Search Console](https://search.google.com/search-console)
2. Get verification meta tag code
3. Replace `"your-google-verification-code"` with actual code

**Example:**
```typescript
verification: {
  google: "abc123xyz456",  // From Google Search Console
},
```

---

### 3. Optional: Update Admin Email

If you want to use your domain email for default admin:

**File:** `backend/src/config/app.config.ts`

**Current (Line 31):**
```typescript
email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com',
```

**Action:**
Set environment variable:
```bash
DEFAULT_ADMIN_EMAIL=admin@yourdomain.com
```

Or change default in code:
```typescript
email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@yourdomain.com',
```

---

## Quick Update Script

Save this as `update-domain.sh` for quick updates:

```bash
#!/bin/bash

# Usage: ./update-domain.sh yourdomain.com

NEW_DOMAIN=$1

if [ -z "$NEW_DOMAIN" ]; then
  echo "Usage: ./update-domain.sh yourdomain.com"
  exit 1
fi

echo "Updating domain to: $NEW_DOMAIN"

# Update robots.txt
sed -i '' "s/yoursite\.com/$NEW_DOMAIN/g" frontend/public/robots.txt
echo "✓ Updated robots.txt"

# Update StructuredData.tsx
sed -i '' "s|https://www.yoursite.com|https://www.$NEW_DOMAIN|g" \
  frontend/components/StructuredData.tsx
echo "✓ Updated StructuredData.tsx"

# Update metadata.ts fallback (optional, env variable is preferred)
sed -i '' "s/yoursite\.com/$NEW_DOMAIN/g" frontend/lib/metadata.ts
echo "✓ Updated metadata.ts"

echo ""
echo "✅ Code files updated!"
echo ""
echo "⚠️  Don't forget to:"
echo "1. Set environment variables in .env files"
echo "2. Update Google verification code in frontend/app/layout.tsx"
echo "3. Rebuild the application: npm run build"
```

Make executable and run:
```bash
chmod +x update-domain.sh
./update-domain.sh yourdomain.com
```

---

## Checklist Before Deployment

- [ ] **Backend .env configured:**
  - [ ] `APP_URL` set to production domain
  - [ ] `API_URL` set to production API URL
  - [ ] `ADMIN_URL` set to production admin URL
  - [ ] `CORS_ORIGINS` includes production domains

- [ ] **Frontend .env.local configured:**
  - [ ] `NEXT_PUBLIC_API_URL` set to production API
  - [ ] `NEXT_PUBLIC_SITE_URL` set to production domain

- [ ] **Admin .env.local configured:**
  - [ ] `NEXT_PUBLIC_API_URL` set to production API

- [ ] **Code files updated:**
  - [ ] `frontend/public/robots.txt` - Sitemap URL
  - [ ] `frontend/components/StructuredData.tsx` - All schema URLs
  - [ ] `frontend/app/layout.tsx` - Google verification code

- [ ] **Rebuild applications:**
  - [ ] Backend: `cd backend && npm run build`
  - [ ] Frontend: `cd frontend && npm run build`
  - [ ] Admin: `cd admin && npm run build`

- [ ] **DNS Configuration:**
  - [ ] Main domain → Frontend server
  - [ ] API subdomain → Backend server
  - [ ] Admin subdomain → Admin server
  - [ ] SSL certificates installed

- [ ] **Post-deployment verification:**
  - [ ] Test main site loads: `https://yourdomain.com`
  - [ ] Test API health: `https://api.yourdomain.com/api/health`
  - [ ] Test admin panel: `https://admin.yourdomain.com`
  - [ ] Verify robots.txt: `https://yourdomain.com/robots.txt`
  - [ ] Check structured data: [Google Rich Results Test](https://search.google.com/test/rich-results)
  - [ ] Verify Google Search Console ownership

---

## Example Domain Configurations

### Example 1: Single Domain with Subdirectories
**Domain:** `cardealer.com`
```bash
# Backend .env
APP_URL=https://cardealer.com
API_URL=https://cardealer.com/api
ADMIN_URL=https://cardealer.com/admin
CORS_ORIGINS=https://cardealer.com

# Frontend .env.local
NEXT_PUBLIC_API_URL=https://cardealer.com/api
NEXT_PUBLIC_SITE_URL=https://cardealer.com

# Admin .env.local
NEXT_PUBLIC_API_URL=https://cardealer.com/api
```

### Example 2: Multiple Subdomains (Recommended)
**Domain:** `cardealer.com`
```bash
# Backend .env
APP_URL=https://cardealer.com
API_URL=https://api.cardealer.com
ADMIN_URL=https://admin.cardealer.com
CORS_ORIGINS=https://admin.cardealer.com,https://cardealer.com

# Frontend .env.local
NEXT_PUBLIC_API_URL=https://api.cardealer.com/api
NEXT_PUBLIC_SITE_URL=https://cardealer.com

# Admin .env.local
NEXT_PUBLIC_API_URL=https://api.cardealer.com/api
```

**DNS Records:**
```
A       cardealer.com           → Frontend Server IP
A       api.cardealer.com       → Backend Server IP
A       admin.cardealer.com     → Admin Server IP
```

### Example 3: Separate Domains
**Domains:** `carshowroom.com`, `api.carshowroom.net`, `manage.carshowroom.net`
```bash
# Backend .env
APP_URL=https://carshowroom.com
API_URL=https://api.carshowroom.net
ADMIN_URL=https://manage.carshowroom.net
CORS_ORIGINS=https://manage.carshowroom.net,https://carshowroom.com

# Frontend .env.local
NEXT_PUBLIC_API_URL=https://api.carshowroom.net/api
NEXT_PUBLIC_SITE_URL=https://carshowroom.com

# Admin .env.local
NEXT_PUBLIC_API_URL=https://api.carshowroom.net/api
```

---

## Files Summary

### Files Using Environment Variables (✅ No Code Change Needed)
These automatically use your .env configuration:

1. ✅ `backend/src/config/app.config.ts` - Reads from env
2. ✅ `backend/src/main.ts` - Uses appConfig
3. ✅ `backend/src/modules/enquiries/enquiry.service.ts` - Uses appConfig.appUrl
4. ✅ `frontend/lib/metadata.ts` - Uses NEXT_PUBLIC_SITE_URL (has fallback)
5. ✅ `frontend/lib/api.ts` - Uses NEXT_PUBLIC_API_URL
6. ✅ All admin components - Use NEXT_PUBLIC_API_URL

### Files with Hardcoded Placeholders (⚠️ Code Change Required)

1. ⚠️ `frontend/public/robots.txt` - Sitemap URL
2. ⚠️ `frontend/components/StructuredData.tsx` - Schema.org URLs (5 locations)
3. ⚠️ `frontend/app/layout.tsx` - Google verification code

### Documentation Files (📝 For Reference Only)
These don't need updating (examples/guides):
- `DEPLOYMENT_READINESS.md`
- `RATE_LIMITING_GUIDE.md`
- `SEO_OPTIMIZATION_COMPLETE.md`
- All other `.md` files

---

## After Domain Acquisition Steps

1. **Update environment variables** (.env files) - 5 minutes
2. **Run update script** or manually edit 2 code files - 10 minutes
3. **Get Google verification code** - 5 minutes
4. **Test locally** with new URLs - 15 minutes
5. **Build applications** - 10 minutes
6. **Deploy to production** - Varies
7. **Verify deployment** - 15 minutes

**Total time: ~1 hour**

---

## Need Help?

After acquiring your domain, follow this sequence:

1. Set up DNS records (A/CNAME)
2. Install SSL certificates (Let's Encrypt)
3. Update all .env files with production URLs
4. Run the update script or manually edit code files
5. Get Google Search Console verification
6. Build all applications
7. Deploy to production servers
8. Test all endpoints
9. Submit sitemap to Google Search Console

Your application is already designed to work with environment variables, so most configuration is handled through .env files!
