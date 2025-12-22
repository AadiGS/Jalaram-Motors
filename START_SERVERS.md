# 🚀 QUICK START GUIDE - Fix Network Error

## ❌ Problem Found
Your **backend is NOT running** on port 3001!  
This is why you're getting a network error during login.

Also, the `.env.local` file was missing in the admin folder.

## ✅ What I Fixed
1. ✅ Created `/admin/.env.local` with correct API URL
2. ℹ️  Backend needs to be started (see below)

---

## 🎯 START SERVERS NOW

### Step 1: Start Backend (Port 3001)
```bash
cd /Users/girishs/girish_Projects/CarStore/CarStore/backend
npm run dev
```

**Expected Output:**
```
🚀 Server running on 0.0.0.0:3001
📝 Environment: development
🔗 API URL: http://localhost:3001/api
🏥 Health check: http://localhost:3001/api/health
```

**Keep this terminal running!**

---

### Step 2: Restart Admin Panel (Port 3000)
The admin panel is running, but needs to be restarted to load the new `.env.local` file.

**Stop the current admin panel:**
- Press `Ctrl+C` in the terminal where admin is running

**Then start it again:**
```bash
cd /Users/girishs/girish_Projects/CarStore/CarStore/admin
npm run dev
```

**Expected Output:**
```
✓ Ready on http://localhost:3000
```

---

## 🔧 Verify Everything Works

### Test 1: Check Backend Health
```bash
curl http://localhost:3001/api/health
```

**Should Return:**
```json
{"status":"ok","timestamp":"...","version":"1.0.0"}
```

### Test 2: Check Ports
```bash
lsof -i :3001  # Should show backend
lsof -i :3000  # Should show admin
```

### Test 3: Login
1. Open: `http://localhost:3000/login`
2. **Email:** `somaiya.aadi@gmail.com`
3. **Password:** `Admin@123`
4. Click "Sign in"
5. **Should work now!** ✅

---

## 📁 Created Files

### `/admin/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

This tells the admin panel where to find the backend API.

---

## 🔍 Why This Happened

### Network Error Root Causes:
1. ❌ Backend not running → Frontend can't connect
2. ❌ Missing `.env.local` → Frontend doesn't know backend URL
3. ❌ Both issues combined → "Network Error"

### Now Fixed:
1. ✅ `.env.local` created with correct API URL
2. ⏳ Backend needs to be started (manual step)
3. ⏳ Admin needs restart to load new config

---

## 📋 Quick Checklist

**Before Login:**
- [ ] Backend running on port 3001
- [ ] Admin panel running on port 3000
- [ ] Admin panel restarted after `.env.local` was added
- [ ] `curl http://localhost:3001/api/health` returns OK

**After Login:**
- [ ] No network error
- [ ] Redirects to dashboard
- [ ] See user name "Aadi G Somaiya" in sidebar

---

## 💡 Troubleshooting

### Still Getting Network Error?

**Check 1: Backend Status**
```bash
lsof -i :3001
```
If nothing shows, backend is not running.

**Check 2: Test API Directly**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"somaiya.aadi@gmail.com","password":"Admin@123"}'
```

Should return success with token.

**Check 3: Browser Console (F12)**
- Network tab should show request to `http://localhost:3001/api/auth/login`
- If it shows `http://localhost:3000/api/auth/login`, admin wasn't restarted

**Check 4: CORS**
Backend should allow requests from `http://localhost:3000`

---

## 🎯 Summary

**TO FIX THE NETWORK ERROR:**

1. **Start Backend:**
   ```bash
   cd backend && npm run dev
   ```

2. **Restart Admin Panel:**
   - Stop current (Ctrl+C)
   - Start again: `npm run dev`

3. **Test Login:**
   - `somaiya.aadi@gmail.com` / `Admin@123`

**That's it!** The network error should be gone.

---

*Created: December 21, 2025*  
*Issue: Network Error During Login*  
*Status: ✅ Config Fixed, ⏳ Services Need Starting*

