# 🧪 Testing Guide - Complete System Test

## 📋 Pre-Test Checklist

Before testing, ensure:
- [ ] Supabase database is set up (migrations run)
- [ ] `.env` file exists in backend directory
- [ ] All dependencies installed (`npm install` in root, backend, admin, frontend)

---

## 🚀 Step 1: Start All Services

### Terminal 1 - Backend API
```powershell
cd backend
npm run dev
```
**Expected:** 
- Server starts on port 3001
- "Server running on port 3001" message
- Database connection successful

**Test:**
```powershell
curl http://localhost:3001/health
```
**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-16T...",
  "version": "1.0.0"
}
```

---

### Terminal 2 - Admin Panel
```powershell
cd admin
npm run dev
```
**Expected:**
- Next.js starts on port 3000
- "Ready on http://localhost:3000"

**Test:** Open browser → http://localhost:3000
**Expected:** Login page displays

---

### Terminal 3 - Public Website
```powershell
cd frontend
npm run dev
```
**Expected:**
- Next.js starts on port 3002
- "Ready on http://localhost:3002"

**Test:** Open browser → http://localhost:3002
**Expected:** Product catalog page displays

---

## 🔐 Step 2: Test Authentication

### 2.1 Admin Login
1. Go to: http://localhost:3000
2. Enter credentials:
   - Email: `admin@example.com`
   - Password: `Admin@123`
3. Click "Sign in"

**Expected:**
- ✅ Redirect to dashboard
- ✅ See welcome message with admin name
- ✅ See sidebar with navigation
- ✅ See statistics cards (0 products, 0 categories, etc.)

### 2.2 Test Protected Routes
1. Open new incognito window
2. Try to access: http://localhost:3000/dashboard/products

**Expected:**
- ✅ Redirect to login page
- ✅ Cannot access without authentication

### 2.3 Test Logout
1. In logged-in session, click "Logout" in sidebar
2. Observe behavior

**Expected:**
- ✅ Redirect to login page
- ✅ Cannot access dashboard anymore

---

## 📦 Step 3: Test Complete Workflow

### 3.1 Create Dealer
1. Login to admin
2. Click "Dealers" in sidebar
3. Click "Add Dealer"
4. Fill in:
   - Name: `ABC Motors`
   - Email: `contact@abcmotors.com`
   - Phone: `+91 98765 43210`
5. Click "Create Dealer"

**Expected:**
- ✅ Success message
- ✅ Dealer appears in table
- ✅ Shows as "Active"

### 3.2 Create Showroom
1. Still on Dealers page, scroll to Showrooms section
2. Click "Add Showroom"
3. Fill in:
   - Dealer: Select "ABC Motors"
   - Name: `Downtown Branch`
   - Address: `123 Main Street`
   - City: `Mumbai`
   - State: `Maharashtra`
   - Pincode: `400001`
4. Click "Create Showroom"

**Expected:**
- ✅ Success message
- ✅ Showroom appears in table
- ✅ Shows dealer name "ABC Motors"
- ✅ Shows location "Mumbai, Maharashtra"

### 3.3 Create Category
1. Click "Categories" in sidebar
2. Click "Add Category"
3. Fill in:
   - Name: `Cars`
   - Description: `Passenger vehicles`
4. Click "Create Category"

**Expected:**
- ✅ Success message
- ✅ Category appears in table
- ✅ Slug auto-generated: `cars`
- ✅ Shows as "Active"

### 3.4 Create Product
1. Click "Products" in sidebar
2. Click "Add Product"
3. Fill in:
   - Title: `2024 Honda Civic LX`
   - SKU: `HC-2024-001`
   - Price: `2500000`
   - Category: Select "Cars"
   - Dealer: Select "ABC Motors"
   - Short Description: `Reliable and efficient sedan`
   - Long Description: `The 2024 Honda Civic LX offers excellent fuel economy...`
   - Inventory Type: `SINGLE`
   - Visibility: `public`
   - Active: ✓ (checked)
4. Select Showroom: Check "Downtown Branch"
5. Click "Create Product"

**Expected:**
- ✅ Redirect to products list
- ✅ Product appears in table
- ✅ Shows price: ₹25,00,000
- ✅ Shows category: Cars
- ✅ Shows dealer: ABC Motors
- ✅ Shows as "Active"

---

## 🔍 Step 4: Test Search & Filters

### 4.1 Test Product Search
1. On Products page
2. Enter in search box: `Honda`
3. Click "Search"

**Expected:**
- ✅ Shows Honda Civic product
- ✅ Shows "Showing 1 products for 'Honda'"

### 4.2 Test Clear Search
1. Click "Clear" button

**Expected:**
- ✅ Shows all products again
- ✅ Search box cleared

---

## 👥 Step 5: Test User Management

### 5.1 Create User
1. Click "Users" in sidebar
2. Click "Add User"
3. Fill in:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `Password@123`
   - Role: `BUSINESS_USER`
4. Click "Create User"

**Expected:**
- ✅ Success message
- ✅ User appears in table
- ✅ Role badge shows "BUSINESS USER" (blue)
- ✅ Status shows "Active" (green)
- ✅ Last Login shows "Never"

### 5.2 Change Password
1. Click key icon (🔑) next to John Doe
2. Enter:
   - New Password: `NewPass@123`
   - Confirm Password: `NewPass@123`
3. Click "Update Password"

**Expected:**
- ✅ Success message
- ✅ Modal closes

### 5.3 Toggle User Status
1. Click power icon (⚡) next to John Doe

**Expected:**
- ✅ Status changes to "Inactive" (red)
- ✅ Badge updates immediately

2. Click power icon again

**Expected:**
- ✅ Status changes back to "Active" (green)

---

## 🏷️ Step 6: Test Flags Management

### 6.1 View Default Flags
1. Click "Flags" in sidebar

**Expected:**
- ✅ See 7 default flags in card layout:
  - NEW (high priority - red/orange badge)
  - FEATURED
  - COMING_SOON
  - SOLD
  - ON_HOLD
  - ARCHIVED
  - SPECIAL_OFFER

### 6.2 Edit Flag
1. Click edit icon on "NEW" flag
2. Change:
   - Priority: `95`
   - Display Duration: `30`
3. Click "Update Flag"

**Expected:**
- ✅ Success message
- ✅ Flag updates in card
- ✅ Priority badge color may change

### 6.3 Create Custom Flag
1. Click "Add Flag"
2. Fill in:
   - Key: `LIMITED_EDITION`
   - Label: `Limited Edition`
   - Description: `Exclusive limited edition items`
   - Priority: `85`
   - Display Duration: `60`
3. Click "Create Flag"

**Expected:**
- ✅ Success message
- ✅ New flag appears in grid
- ✅ Shows with appropriate priority color

---

## 🌐 Step 7: Test Public Website

### 7.1 Browse Catalog
1. Open: http://localhost:3002

**Expected:**
- ✅ Hero section with search bar
- ✅ Product grid showing Honda Civic
- ✅ Category sidebar showing "Cars"
- ✅ Product card shows:
  - Title: 2024 Honda Civic LX
  - Price: ₹25,00,000
  - Category: Cars

### 7.2 Test Category Filter
1. Click "Cars" in sidebar

**Expected:**
- ✅ Shows only Cars category products
- ✅ "Cars" highlighted in blue

2. Click "All Categories"

**Expected:**
- ✅ Shows all products again

### 7.3 Test Search
1. Enter in search bar: `Honda`
2. Click "Search"

**Expected:**
- ✅ Shows Honda Civic
- ✅ Shows "Showing 1 products"

### 7.4 View Product Details
1. Click on Honda Civic card

**Expected:**
- ✅ Redirect to product details page
- ✅ Shows:
  - Product title
  - Price: ₹25,00,000
  - Category: Cars
  - Dealer: ABC Motors
  - Short description
  - Long description
  - SKU: HC-2024-001
  - Availability: Available
  - Showroom: Downtown Branch (Mumbai, Maharashtra)
  - "Enquire Now" button

### 7.5 Submit Enquiry
1. Click "Enquire Now" button
2. Fill in form:
   - Name: `Test Customer`
   - Phone: `9876543210`
   - Email: `customer@example.com`
   - City: `Mumbai`
   - State: `Maharashtra`
   - Message: `Interested in test drive`
3. Click "Submit Enquiry"

**Expected:**
- ✅ Success alert: "Thank you for your enquiry!"
- ✅ Modal closes
- ✅ Form resets

---

## 🔄 Step 8: Test Pagination

### 8.1 Create More Products
1. Go to admin → Products → Add Product
2. Create 5 more products (use different names)

### 8.2 Test Pagination (if you have 12+ products)
1. On Products page, scroll to bottom

**Expected:**
- ✅ See pagination controls
- ✅ "Page 1 of X" display
- ✅ Previous/Next buttons

2. Click "Next"

**Expected:**
- ✅ Shows next page of products
- ✅ Page number updates

---

## 🔒 Step 9: Test Authorization

### 9.1 Test Role Restrictions
1. Try to delete a dealer (only SUPER_ADMIN can)

**Expected:**
- ✅ Delete button works for admin@example.com
- ✅ (If you login as BUSINESS_USER, some features should be restricted)

---

## 📱 Step 10: Test Responsive Design

### 10.1 Test Mobile View
1. Open browser DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select "iPhone 12 Pro" or similar

**Expected:**
- ✅ Admin sidebar collapses or adapts
- ✅ Product grid becomes single column
- ✅ Forms stack vertically
- ✅ All features accessible

### 10.2 Test Tablet View
1. Select "iPad" in device toolbar

**Expected:**
- ✅ Product grid shows 2 columns
- ✅ Layout adapts appropriately

---

## ✅ Test Results Checklist

### Backend API
- [ ] Health endpoint works
- [ ] Authentication works
- [ ] All CRUD operations work
- [ ] Search works
- [ ] Pagination works

### Admin Panel
- [ ] Login/logout works
- [ ] Dashboard displays
- [ ] Products CRUD works
- [ ] Categories CRUD works
- [ ] Dealers/Showrooms CRUD works
- [ ] Users CRUD works
- [ ] Flags CRUD works
- [ ] Search works
- [ ] Responsive design works

### Public Website
- [ ] Catalog displays
- [ ] Search works
- [ ] Category filter works
- [ ] Product details display
- [ ] Enquiry form works
- [ ] Showrooms display
- [ ] Responsive design works

---

## 🐛 Common Issues & Solutions

### Issue: "Connection refused" on backend
**Solution:**
- Check if backend is running
- Verify port 3001 is not in use
- Check `.env` file exists with correct database credentials

### Issue: "Module not found" errors
**Solution:**
```powershell
# In the affected directory
rm -rf node_modules
npm install
```

### Issue: Login fails
**Solution:**
- Verify database is seeded: `cd backend && npm run seed`
- Check credentials: `admin@example.com` / `Admin@123`
- Check browser console for errors

### Issue: Products not showing on public site
**Solution:**
- Ensure products are:
  - Active: ✓
  - Visibility: public
  - Not sold
- Check backend API: `curl http://localhost:3001/api/products`

### Issue: Database connection fails
**Solution:**
- Verify Supabase password in `.env`
- Check Supabase project is active
- Try: `cd backend && npm run migrate`

---

## 📊 Performance Tests

### Load Time Tests
1. Open browser DevTools → Network tab
2. Reload pages and check:
   - Admin dashboard: < 2 seconds
   - Product catalog: < 2 seconds
   - Product details: < 1 second

### API Response Times
```powershell
# Test API speed
Measure-Command { curl http://localhost:3001/api/products }
```
**Expected:** < 500ms

---

## 🎉 Test Complete!

If all tests pass:
- ✅ System is working correctly
- ✅ Ready for production (with remaining 30% features)
- ✅ All core functionality operational

---

## 📝 Test Report Template

```
Test Date: ___________
Tester: ___________

Backend API: ✅ / ❌
Admin Panel: ✅ / ❌
Public Website: ✅ / ❌

Issues Found:
1. ___________
2. ___________

Overall Status: PASS / FAIL
```

---

**Happy Testing! 🧪**

