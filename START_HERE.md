# 🚀 START HERE - Quick Setup with Supabase

Your project is configured to use **Supabase** (cloud PostgreSQL). No local installation needed!

---

## ⚡ Quick Setup (5 Minutes)

### Step 1: Get Your Supabase Password

1. Go to: https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq/settings/database
2. Scroll to **Connection String** section
3. Click **Connection pooling** tab
4. Copy or reset your **Password**

### Step 2: Run Setup Script

```powershell
.\setup-supabase.ps1
```

This will:
- ✅ Create `.env` file with your password
- ✅ Install dependencies
- ✅ Run migrations on Supabase
- ✅ Seed default admin user

### Step 3: Start Backend

```powershell
cd backend
npm run dev
```

### Step 4: Test API

```powershell
# Health check
curl http://localhost:3001/health

# Login
curl -X POST http://localhost:3001/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@example.com","password":"Admin@123"}'
```

---

## 🎯 What You Get

✅ **22 Database Tables** created in Supabase  
✅ **Authentication API** (JWT-based)  
✅ **Category Management API**  
✅ **Default Admin Account** (admin@example.com / Admin@123)  
✅ **7 Default Flags** (NEW, FEATURED, etc.)  

---

## 📊 View Your Data

**Supabase Dashboard**: https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq

- **Table Editor** - View/edit data visually
- **SQL Editor** - Run custom queries
- **Storage** - File uploads (for media later)
- **Logs** - Database activity logs

---

## 📚 Documentation

- **`SETUP_WITH_SUPABASE.md`** - Detailed Supabase setup guide
- **`QUICK_START.md`** - API testing examples
- **`CURRENT_STATUS.md`** - Project progress
- **`Project.md`** - Complete specifications

---

## 🆘 Troubleshooting

### "Connection refused"
- Check your Supabase password is correct
- Verify you're connected to the internet

### "Migrations failed"
```powershell
cd backend
npm run migrate:rollback
npm run migrate
```

### "Port 3001 in use"
```powershell
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

---

## ✨ Next Steps

Once backend is running:

1. **Test Authentication** (see `QUICK_START.md`)
2. **Create Categories** via API
3. **Continue Development** (Products, Media, Admin UI)

---

## 🎉 You're Ready!

Your Supabase project is set up and ready to use. No Docker or local PostgreSQL needed!

**Questions?** Check `SETUP_WITH_SUPABASE.md` for detailed information.

