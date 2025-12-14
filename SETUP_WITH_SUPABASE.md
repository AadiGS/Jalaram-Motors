# Setup with Supabase

Your project is already configured with Supabase! This guide will help you set up the database and run the application.

## 🎯 Quick Setup

### Step 1: Get Supabase Database Password

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq
2. Navigate to **Settings** > **Database**
3. Scroll to **Connection String** section
4. Click **Connection pooling** tab
5. Copy the **Password** (or reset it if you forgot)

### Step 2: Create .env File

```powershell
# Copy the Supabase template
Copy-Item backend\.env.supabase -Destination .env

# Open .env and update the password
notepad .env
```

Replace `YOUR_SUPABASE_PASSWORD_HERE` with your actual Supabase password.

### Step 3: Run Migrations

```powershell
cd backend
npm run migrate
```

This will create all 22 tables in your Supabase database.

### Step 4: Seed Default Data

```powershell
npm run seed
```

This creates:
- Default admin user (admin@example.com / Admin@123)
- 7 default flags (NEW, FEATURED, etc.)

### Step 5: Start Backend

```powershell
npm run dev
```

The API will be available at **http://localhost:3001**

---

## 🔍 Verify Setup

### Check Tables in Supabase

1. Go to **Table Editor** in Supabase Dashboard
2. You should see 22 tables:
   - users, dealers, showrooms
   - categories, flags, attribute_definitions
   - products, product_showrooms, media
   - customers, otp_verifications, enquiries
   - banner_configs
   - oauth_clients, access_tokens, refresh_tokens
   - oauth_audit, marketing_request_logs
   - profanity_reports, ip_blocks
   - audit_logs, analytics_events

### Test the API

```powershell
# Health check
curl http://localhost:3001/health

# Login
curl -X POST http://localhost:3001/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@example.com","password":"Admin@123"}'
```

---

## 📊 Supabase Features Available

### Database
- ✅ PostgreSQL 15 with all extensions
- ✅ Connection pooling (Supavisor)
- ✅ Automatic backups
- ✅ Real-time subscriptions (if needed later)

### Storage
- ✅ File storage for media uploads
- ✅ CDN delivery
- ✅ Image transformations

### Authentication (Optional)
- Can use Supabase Auth if needed
- Currently using custom JWT auth

### API
- ✅ Auto-generated REST API
- ✅ GraphQL support (if needed)

---

## 🗄️ Database Connection Details

Your Supabase connection uses **Connection Pooling** (recommended):

```
Host: aws-0-ap-south-1.pooler.supabase.com
Port: 6543
Database: postgres
User: postgres.jwhqsnvqrkvnppetwnbq
Password: [Your Supabase Password]
SSL: Required
```

### Direct Connection (Alternative)

If you need direct connection (for tools like pgAdmin):

```
Host: aws-0-ap-south-1.pooler.supabase.com
Port: 5432
Database: postgres
User: postgres.jwhqsnvqrkvnppetwnbq
Password: [Your Supabase Password]
SSL: Required
```

---

## 🎨 Supabase Dashboard Access

- **Project URL**: https://jwhqsnvqrkvnppetwnbq.supabase.co
- **Dashboard**: https://supabase.com/dashboard/project/jwhqsnvqrkvnppetwnbq

### Useful Dashboard Sections

1. **Table Editor** - View/edit data visually
2. **SQL Editor** - Run custom queries
3. **Database** - Connection strings, migrations
4. **Storage** - File uploads (for media)
5. **Logs** - Database logs and errors

---

## 🔧 Configuration Options

### Use Supabase Storage for Media

Update `.env`:
```env
STORAGE_PROVIDER=supabase
STORAGE_BUCKET=catalog-media
SUPABASE_URL=https://jwhqsnvqrkvnppetwnbq.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Create storage bucket in Supabase Dashboard:
1. Go to **Storage**
2. Create new bucket: `catalog-media`
3. Set to **Public** for product images

### Disable Redis (Optional)

If you don't need Redis for development:

```env
REDIS_HOST=
REDIS_PORT=
```

The app will skip Redis connection if host is empty.

---

## 🐛 Troubleshooting

### "Connection refused" or "timeout"

1. Check your Supabase password is correct
2. Ensure you're using the **pooler** host (port 6543)
3. Verify SSL is enabled (`DB_SSL=true`)

### "Database does not exist"

Use `postgres` as the database name (not `catalog_db`):
```env
DB_NAME=postgres
```

### "Too many connections"

You're using connection pooling, so this shouldn't happen. If it does:
1. Reduce `DB_POOL_MAX` in `.env`
2. Check for connection leaks in code

### Migrations fail

```powershell
# Check current migration status
cd backend
npx knex migrate:status --knexfile src/database/knexfile.ts

# Rollback and retry
npx knex migrate:rollback --knexfile src/database/knexfile.ts
npm run migrate
```

---

## 📈 Monitoring

### View Database Activity

1. Go to Supabase Dashboard > **Database** > **Roles**
2. Click on your user
3. View active connections and queries

### Check Logs

1. Go to **Logs** > **Postgres Logs**
2. Filter by severity or search for errors

---

## 🚀 Next Steps

Once setup is complete:

1. **Test Authentication**
   ```powershell
   # See QUICK_START.md for API examples
   ```

2. **Create Categories**
   ```powershell
   # Use the admin token to create categories
   ```

3. **Continue Development**
   - Add products
   - Upload media
   - Build admin UI

---

## 💡 Pro Tips

### Use Supabase SQL Editor

Run queries directly in the dashboard:
```sql
-- View all users
SELECT * FROM users;

-- View categories
SELECT * FROM categories;

-- Check migrations
SELECT * FROM knex_migrations;
```

### Enable Row Level Security (Later)

For production, enable RLS on sensitive tables:
1. Go to **Authentication** > **Policies**
2. Create policies for each table
3. Our app uses custom auth, so RLS is optional

### Backup Your Data

Supabase automatically backs up your database daily. You can also:
1. Go to **Database** > **Backups**
2. Download manual backups anytime

---

## 🆘 Support

- **Supabase Docs**: https://supabase.com/docs
- **Project Issues**: Check `CURRENT_STATUS.md`
- **API Testing**: See `QUICK_START.md`

---

**Your Supabase Project**: jwhqsnvqrkvnppetwnbq  
**Region**: ap-south-1 (Mumbai, India)  
**Status**: Ready to use! 🎉

