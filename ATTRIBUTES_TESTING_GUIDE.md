# Category Attributes - Testing Guide

## ✅ Complete Implementation Summary

All features have been implemented! Here's what's ready to test:

### Backend (100% Complete)
- ✅ Database schema (category_attributes, product_attributes)
- ✅ Full CRUD API for category attributes
- ✅ Product API integration (save/retrieve attributes)
- ✅ Hierarchy support (inherit from parent categories)
- ✅ Listing attributes endpoint (max 2 from root)

### Frontend (100% Complete)
- ✅ Admin UI for managing category attributes
- ✅ Product form with dynamic attribute fields
- ✅ Public listing page showing 2 attributes per product
- ✅ Public details page showing all attributes

---

## 🧪 End-to-End Testing Steps

### Step 1: Start All Services

```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Admin Frontend
cd admin
npm run dev

# Terminal 3 - Public Frontend
cd frontend
npm run dev
```

**URLs:**
- Backend API: http://localhost:3001
- Admin Panel: http://localhost:3000
- Public Site: http://localhost:3002

---

### Step 2: Create a Category

1. Go to Admin Panel: http://localhost:3000/login
2. Login with: `admin@example.com` / `Admin@123`
3. Navigate to **Categories** page
4. Click **"Add Category"**
5. Create a root category:
   - Name: `Cars`
   - Description: `All types of cars`
   - Parent Category: (leave empty for root)
   - Active: ✓
6. Click **"Create Category"**

---

### Step 3: Add Attributes to Category

1. In the Categories list, find "Cars"
2. Click the **purple gear icon** (⚙️) next to "Cars"
3. You'll be taken to: `/dashboard/categories/{id}/attributes`
4. Click **"Add Attribute"**

**Create Attribute 1: Engine Type**
- Attribute Name: `Engine Type`
- Data Type: `Dropdown`
- Dropdown Options: `Petrol, Diesel, Electric, Hybrid`
- Required: ✓
- Show in Listing: ✓ (this will appear on product cards)
- Display Order: `1`
- Active: ✓
- Click **"Create"**

**Create Attribute 2: Seating Capacity**
- Attribute Name: `Seating Capacity`
- Data Type: `Number`
- Unit: `seats`
- Required: ✓
- Show in Listing: ✓ (this will appear on product cards)
- Display Order: `2`
- Active: ✓
- Click **"Create"**

**Create Attribute 3: Transmission**
- Attribute Name: `Transmission`
- Data Type: `Dropdown`
- Dropdown Options: `Manual, Automatic, CVT`
- Required: ✓
- Show in Listing: ✗ (only details page)
- Display Order: `3`
- Active: ✓
- Click **"Create"**

**Create Attribute 4: Fuel Tank Capacity**
- Attribute Name: `Fuel Tank Capacity`
- Data Type: `Number`
- Unit: `liters`
- Required: ✗
- Show in Listing: ✗
- Display Order: `4`
- Active: ✓
- Click **"Create"**

---

### Step 4: Create a Child Category (Optional - to test hierarchy)

1. Go back to **Categories** page
2. Click **"Add Category"**
3. Create a child category:
   - Name: `SUVs`
   - Description: `Sport Utility Vehicles`
   - Parent Category: Select `Cars`
   - Active: ✓
4. Click **"Create Category"**
5. Click the **gear icon** next to "SUVs"
6. Add SUV-specific attributes:

**SUV Attribute 1: Ground Clearance**
- Attribute Name: `Ground Clearance`
- Data Type: `Number`
- Unit: `mm`
- Required: ✓
- Show in Listing: ✗
- Display Order: `5`
- Active: ✓

**SUV Attribute 2: 4WD Available**
- Attribute Name: `4WD Available`
- Data Type: `Boolean`
- Required: ✗
- Show in Listing: ✗
- Display Order: `6`
- Active: ✓

---

### Step 5: Create a Dealer & Showroom

1. Go to **Dealers & Showrooms** page
2. Click **"Add Dealer"**
   - Name: `Toyota Authorized Dealer`
   - Contact Email: `dealer@toyota.com`
   - Contact Phone: `+91 1234567890`
   - Active: ✓
3. Click **"Add Showroom"**
   - Name: `Toyota Showroom - Mumbai`
   - Dealer: Select `Toyota Authorized Dealer`
   - Address: `123 Main Street`
   - City: `Mumbai`
   - State: `Maharashtra`
   - Pincode: `400001`
   - Active: ✓

---

### Step 6: Create a Product with Attributes

1. Go to **Products** page
2. Click **"Add New Product"**
3. Fill in basic information:
   - Product Title: `2024 Toyota Fortuner`
   - SKU: `TF-2024-001`
   - Price: `3500000`
   - Category: Select `SUVs` (or `Cars` if you didn't create SUVs)
   - Dealer: Select `Toyota Authorized Dealer`
   - Short Description: `Premium 7-seater SUV with powerful performance`
   - Long Description: `The Toyota Fortuner is a rugged and reliable SUV...`

4. **🎯 Product Specifications Section Appears!**
   - You'll see attributes from both "Cars" (root) and "SUVs" (child)
   - Grouped by category level

5. Fill in attribute values:
   - **From "Cars" category:**
     - Engine Type: Select `Diesel`
     - Seating Capacity: `7`
     - Transmission: Select `Automatic`
     - Fuel Tank Capacity: `80`
   
   - **From "SUVs" category:**
     - Ground Clearance: `220`
     - 4WD Available: ✓ (check the box)

6. Fill in inventory:
   - Inventory Type: `Single Item`
   - Visibility: `Public`
   - Active: ✓

7. Select showroom:
   - Check `Toyota Showroom - Mumbai`

8. Click **"Create Product"**

---

### Step 7: View Product on Public Listing Page

1. Open a new browser tab (or incognito window)
2. Go to: http://localhost:3002
3. You should see your product card!
4. **✅ Check:** Below the product description, you should see:
   ```
   Engine Type: Diesel
   Seating Capacity: 7 seats
   ```
   (These are the 2 attributes marked "Show in Listing")

---

### Step 8: View Product Details Page

1. Click on the product card
2. You'll be taken to: `/products/{id}`
3. Scroll down to the **"Specifications"** section
4. **✅ Check:** You should see ALL 6 attributes:
   - Engine Type: Diesel
   - Seating Capacity: 7 seats
   - Transmission: Automatic
   - Fuel Tank Capacity: 80 liters
   - Ground Clearance: 220 mm
   - 4WD Available: Yes (green badge)

---

## 🎯 What to Verify

### ✅ Admin Panel - Attribute Management
- [ ] Can create attributes with different data types
- [ ] Can edit existing attributes
- [ ] Can delete attributes
- [ ] Dropdown options work correctly
- [ ] Units display properly for number fields
- [ ] Required/Show in Listing flags work
- [ ] Display order affects attribute sorting

### ✅ Admin Panel - Product Form
- [ ] Attributes appear when category is selected
- [ ] Attributes from parent categories are shown
- [ ] Grouped by category level (Root → Child)
- [ ] Input fields match data types:
  - Text: text input
  - Number: number input with unit
  - Dropdown: select dropdown
  - Boolean: checkbox
  - Date: date picker
  - Textarea: multiline text
- [ ] Required validation works
- [ ] Attributes save with product

### ✅ Public Listing Page
- [ ] Max 2 attributes shown per product card
- [ ] Only attributes marked "Show in Listing" appear
- [ ] Attribute names and values display correctly
- [ ] Units display (e.g., "7 seats")

### ✅ Public Details Page
- [ ] All product attributes shown
- [ ] Sorted by display_order
- [ ] Boolean values show as Yes/No badges
- [ ] Dates formatted nicely
- [ ] Units display for numbers
- [ ] Specifications section styled properly

---

## 🐛 Troubleshooting

### Backend not starting?
```powershell
cd backend
npm install
npm run migrate
npm run dev
```

### Attributes not appearing in product form?
- Make sure the category has attributes defined
- Check that attributes are marked as "Active"
- Verify the category is selected in the product form

### Listing attributes not showing on public page?
- Ensure attributes have `show_in_listing = true`
- Only root category attributes can be marked for listing
- Max 2 attributes will show

### Product details not showing attributes?
- Check that attributes were saved with the product
- Verify the product was created after attributes were defined
- Check browser console for API errors

---

## 📊 Test Data Summary

After following this guide, you'll have:
- ✅ 1 Root Category: "Cars"
- ✅ 1 Child Category: "SUVs" (optional)
- ✅ 6 Attributes total (4 from Cars, 2 from SUVs)
- ✅ 1 Dealer: "Toyota Authorized Dealer"
- ✅ 1 Showroom: "Toyota Showroom - Mumbai"
- ✅ 1 Product: "2024 Toyota Fortuner" with all attributes

---

## 🎉 Success Criteria

The feature is working correctly if:
1. ✅ You can create/edit/delete category attributes via admin UI
2. ✅ Product form shows inherited attributes from category hierarchy
3. ✅ Product listing page shows 2 key attributes per product
4. ✅ Product details page shows all attributes in specifications section
5. ✅ Different data types render correctly (text, number, dropdown, boolean, date)
6. ✅ Units display properly (e.g., "seats", "liters", "mm")

---

## 📝 Notes

- **Attribute Inheritance:** Child categories inherit attributes from parents
- **Listing Limit:** Only 2 attributes from root category can show on listing page
- **Display Order:** Controls the order attributes appear (lower numbers first)
- **Data Types:** Choose the right type for proper validation and display
- **Units:** Optional but recommended for number fields (improves UX)

---

## 🚀 Next Steps

After testing:
1. Create more categories with different attribute sets
2. Test with products in different categories
3. Verify inactive categories hide their products
4. Test with multiple dealers and showrooms
5. Create Business/Branch users and test RBAC

---

**Happy Testing! 🎯**

