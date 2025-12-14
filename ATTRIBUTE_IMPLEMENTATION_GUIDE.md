# Category Attributes Implementation Guide

## Overview
This document explains the category attributes feature implementation.

## Backend Implementation ✅ COMPLETE

### Database Schema
- **`category_attributes`** table stores attribute definitions per category
  - Fields: name, slug, data_type, options (for dropdowns), is_required, show_in_listing, display_order, unit
  - Data types supported: text, number, dropdown, boolean, date, textarea
  
- **`product_attributes`** table stores actual attribute values for products
  - Links products to attribute definitions with their values

### API Endpoints
All endpoints are under `/categories`:

#### Category Attribute Management
- `POST /categories/:categoryId/attributes` - Create new attribute for a category
- `GET /categories/:categoryId/attributes` - Get all attributes for a category
- `GET /categories/:categoryId/attributes/hierarchy` - Get attributes with full parent hierarchy
- `GET /categories/:categoryId/attributes/listing` - Get listing attributes (max 2 from root)
- `GET /categories/attributes/:id` - Get single attribute
- `PUT /categories/attributes/:id` - Update attribute
- `DELETE /categories/attributes/:id` - Delete attribute

#### Product Integration
- Products now accept `attributes` array in create/update requests
- Format: `[{ attribute_id: "uuid", value: "string" }]`
- Product GET requests return attributes with their definitions

### Key Features
1. **Hierarchy Support**: Attributes are inherited from parent categories
2. **Listing Attributes**: Root categories can mark up to 2 attributes to show on product listing pages
3. **Data Types**: Support for text, number, dropdown, boolean, date, textarea
4. **Validation**: Required fields, data type validation, unique slugs per category

## Frontend Implementation 🔄 IN PROGRESS

### Admin UI Components Needed

#### 1. Category Attributes Management Page (`/dashboard/categories/[id]/attributes`)
- **Purpose**: Manage attributes for a specific category
- **Features**:
  - List all attributes for the category
  - Add/Edit/Delete attributes
  - Set data type, required flag, show_in_listing flag
  - Define dropdown options
  - Set display order
  - Show inherited attributes from parent categories (read-only)

#### 2. Product Form Updates (`/dashboard/products/new` & `/dashboard/products/[id]/edit`)
- **Purpose**: Allow setting attribute values when creating/editing products
- **Features**:
  - Fetch attributes for selected category (with hierarchy)
  - Display input fields based on attribute data type:
    - Text/Textarea: text input
    - Number: number input with unit display
    - Dropdown: select dropdown
    - Boolean: checkbox
    - Date: date picker
  - Show which category each attribute belongs to
  - Validate required attributes
  - Save attribute values with product

#### 3. Public Product Listing Page Updates (`/products`)
- **Purpose**: Display 2 key attributes from root category on product cards
- **Features**:
  - Fetch listing attributes for each product
  - Display attribute name and value below product image
  - Format values based on data type (e.g., add unit for numbers)

#### 4. Public Product Details Page Updates (`/products/[slug]`)
- **Purpose**: Display all attributes (from entire category hierarchy)
- **Features**:
  - Fetch all product attributes
  - Group attributes by category (Root → Child → Grandchild)
  - Display in a specifications table
  - Format values appropriately

## Implementation Steps

### Step 1: Category Attributes Management UI ✅ NEXT
1. Add "Manage Attributes" button to category listing page
2. Create `/dashboard/categories/[id]/attributes` page
3. Implement CRUD operations for attributes
4. Show inherited attributes from parents

### Step 2: Product Form Integration
1. Update product form to fetch category attributes
2. Dynamically render input fields based on data types
3. Handle attribute value submission

### Step 3: Public Listing Page
1. Update product card component to show listing attributes
2. Fetch and display 2 attributes per product

### Step 4: Public Details Page
1. Create attributes section in product details
2. Group and display all attributes by category

### Step 5: Testing
1. Create category with attributes
2. Create child category with its own attributes
3. Create product and set attribute values
4. Verify display on listing and details pages

## Usage Example

### Creating a Car Category with Attributes

**Root Category: "Cars"**
Attributes:
- Engine Type (dropdown: Petrol, Diesel, Electric) - Show in listing ✓
- Seating Capacity (number, unit: "seats") - Show in listing ✓
- Transmission (dropdown: Manual, Automatic)
- Fuel Tank Capacity (number, unit: "liters")

**Child Category: "SUVs" (under Cars)**
Attributes:
- Ground Clearance (number, unit: "mm")
- 4WD Available (boolean)
- Boot Space (number, unit: "liters")

**Product: "Toyota Fortuner" (Category: SUVs)**
When creating this product, the form will show:
- From "Cars": Engine Type, Seating Capacity, Transmission, Fuel Tank Capacity
- From "SUVs": Ground Clearance, 4WD Available, Boot Space

**Product Listing Page** will show:
- Engine Type: Diesel
- Seating Capacity: 7 seats

**Product Details Page** will show all 7 attributes grouped by category.

## Technical Notes

### Attribute Value Storage
- All values stored as TEXT in database
- Frontend/Backend parse based on data_type
- Numbers: parseFloat()
- Booleans: 'true'/'false' strings
- Dates: ISO 8601 format
- Dropdowns: exact match from options array

### Performance Considerations
- Attributes fetched with products (single query with JOIN)
- Listing attributes limited to 2 per product
- Caching recommended for public pages

### Validation
- Required attributes must have values
- Dropdown values must match predefined options
- Number values must be valid numbers
- Date values must be valid dates

## API Request/Response Examples

### Create Attribute
```http
POST /categories/123e4567-e89b-12d3-a456-426614174000/attributes
{
  "name": "Engine Type",
  "data_type": "dropdown",
  "options": ["Petrol", "Diesel", "Electric"],
  "is_required": true,
  "show_in_listing": true,
  "display_order": 1
}
```

### Create Product with Attributes
```http
POST /products
{
  "name": "Toyota Fortuner",
  "category_id": "...",
  "dealer_id": "...",
  ...
  "attributes": [
    { "attribute_id": "attr-1-uuid", "value": "Diesel" },
    { "attribute_id": "attr-2-uuid", "value": "7" },
    { "attribute_id": "attr-3-uuid", "value": "Automatic" }
  ]
}
```

### Get Product with Attributes
```http
GET /products/123e4567-e89b-12d3-a456-426614174000

Response:
{
  "success": true,
  "data": {
    "id": "...",
    "name": "Toyota Fortuner",
    ...
    "attributes": [
      {
        "id": "...",
        "product_id": "...",
        "attribute_id": "...",
        "value": "Diesel",
        "attribute": {
          "name": "Engine Type",
          "slug": "engine-type",
          "data_type": "dropdown",
          "unit": null,
          "show_in_listing": true
        }
      }
    ]
  }
}
```

## Next Steps
1. ✅ Backend API complete
2. 🔄 Build admin UI for category attributes
3. ⏳ Update product form
4. ⏳ Update public listing page
5. ⏳ Update public details page
6. ⏳ End-to-end testing

