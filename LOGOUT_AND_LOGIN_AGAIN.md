# 🔄 Please Logout and Login Again

## ⚠️ **Why You're Seeing 401 Errors**

You're getting 401 (Unauthorized) errors because:

1. ✅ You're still using an **old 15-minute token**
2. ✅ That token has **expired**
3. ✅ The system can't refresh it because it's in the old format
4. ✅ You need a **fresh 24-hour token**

---

## 🔧 **Quick Fix - 3 Steps**

### **Step 1: Logout**
1. Click the "Logout" button in the admin panel
2. Or go to: http://localhost:3000/login

### **Step 2: Clear Browser Data (Important!)**
**Option A - Quick (Recommended):**
1. Press `F12` to open DevTools
2. Go to "Application" tab
3. Click "Local Storage" → `http://localhost:3000`
4. Right-click and select "Clear"
5. Close DevTools

**Option B - Full Clear:**
1. Press `Ctrl+Shift+Delete`
2. Select "Cookies and other site data"
3. Time range: "All time"
4. Click "Clear data"

### **Step 3: Login Again**
1. Go to http://localhost:3000
2. Login with:
   - **Email:** `admin@example.com`
   - **Password:** `Admin@123`
3. ✅ You'll get a fresh 24-hour token!

---

## ✅ **After Login**

You should now:
- ✅ See the dashboard without errors
- ✅ Be able to navigate all pages
- ✅ Stay logged in for 24 hours
- ✅ No more 401 errors

---

## 🐛 **If Still Getting 401 Errors**

### **Check 1: Token in Browser**
1. Press `F12`
2. Go to "Application" → "Local Storage"
3. Look for `auth_token`
4. It should exist and be a long string

### **Check 2: Backend is Running**
```powershell
# Check if backend is on port 3001
netstat -ano | findstr ":3001"
```

### **Check 3: Test API Directly**
```powershell
# Should return categories (public endpoint)
Invoke-RestMethod -Uri "http://localhost:3001/api/categories" -Method Get
```

---

## 📝 **What Changed**

| Before | After |
|--------|-------|
| Token valid: 15 minutes | Token valid: **24 hours** |
| No auto-refresh | **Auto-refresh** enabled |
| Logout every 15 min | Logout only when you want |

---

## 🎯 **Expected Result**

After logout and fresh login:
- ✅ No 401 errors
- ✅ All pages load correctly
- ✅ Can create/edit/delete content
- ✅ Stay logged in for 24 hours

---

## 🚀 **Quick Commands**

**If you want to restart everything fresh:**

```powershell
# Stop all services
.\stop-all.ps1

# Start all services
.\start-all.ps1

# Clear browser, then login at http://localhost:3000
```

---

**Just logout, clear browser data, and login again - that's all you need!** 🎉

