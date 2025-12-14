# 🚀 Start All Services - Quick Guide

## Option 1: Start Each Service Manually (Recommended for Testing)

### Terminal 1 - Backend API
```powershell
cd "D:\Girish Projects\Catalog car site\backend"
npm run dev
```
**Expected Output:**
```
> catalog-backend@1.0.0 dev
> ts-node-dev --respawn --transpile-only src/main.ts

[INFO] ts-node-dev ver. 2.0.0
✓ Database connection successful
✓ Redis connection successful (or skipped)
Server running on port 3001
```

**Access:** http://localhost:3001
**Test:** http://localhost:3001/health

---

### Terminal 2 - Admin Panel
```powershell
cd "D:\Girish Projects\Catalog car site\admin"
npm run dev
```
**Expected Output:**
```
> admin@0.1.0 dev
> next dev

  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  ✓ Ready in 2.5s
```

**Access:** http://localhost:3000
**Login:** admin@example.com / Admin@123

---

### Terminal 3 - Public Website
```powershell
cd "D:\Girish Projects\Catalog car site\frontend"
npm run dev
```
**Expected Output:**
```
> frontend@0.1.0 dev
> next dev -p 3002

  ▲ Next.js 14.x.x
  - Local:        http://localhost:3002
  ✓ Ready in 2.5s
```

**Access:** http://localhost:3002

---

## Option 2: Start All at Once (Advanced)

### Using Concurrently (if installed)
```powershell
cd "D:\Girish Projects\Catalog car site"
npm run dev
```

This will start all three services simultaneously.

---

## ✅ Verify Services Are Running

### Check Ports
```powershell
netstat -ano | findstr "3000 3001 3002"
```

**Expected:** See 3 lines showing LISTENING on ports 3000, 3001, 3002

### Test Each Service

**Backend:**
```powershell
curl http://localhost:3001/health
```

**Admin:**
```powershell
curl http://localhost:3000
```

**Public:**
```powershell
curl http://localhost:3002
```

---

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Find process using port
netstat -ano | findstr ":3001"

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Backend Won't Start
1. Check `.env` file exists in backend directory
2. Verify Supabase credentials
3. Check database connection:
   ```powershell
   cd backend
   npm run migrate
   ```

### Frontend Won't Start
1. Check dependencies installed:
   ```powershell
   cd admin  # or frontend
   npm install
   ```

---

## 🎯 Quick Start Commands

**Copy and paste these in 3 separate PowerShell windows:**

**Window 1:**
```powershell
cd "D:\Girish Projects\Catalog car site\backend"; npm run dev
```

**Window 2:**
```powershell
cd "D:\Girish Projects\Catalog car site\admin"; npm run dev
```

**Window 3:**
```powershell
cd "D:\Girish Projects\Catalog car site\frontend"; npm run dev
```

---

## 🎉 Success Indicators

When all services are running, you should see:

✅ **Backend:** Console shows "Server running on port 3001"
✅ **Admin:** Browser at http://localhost:3000 shows login page
✅ **Public:** Browser at http://localhost:3002 shows product catalog

---

## 🛑 Stop All Services

Press `Ctrl+C` in each terminal window.

---

## 📝 Service URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Backend API | http://localhost:3001 | RESTful API |
| Admin Panel | http://localhost:3000 | Management interface |
| Public Site | http://localhost:3002 | Customer catalog |
| API Health | http://localhost:3001/health | Health check |
| API Docs | http://localhost:3001/api | API endpoints list |

---

**Ready to start? Open 3 terminals and run the commands above!** 🚀

