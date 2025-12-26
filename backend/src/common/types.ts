import { Request } from 'express';

// User roles
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  SUPER_ADMIN = 'SUPER_ADMIN',
  BUSINESS_USER = 'BUSINESS_USER',
  BRANCH_USER = 'BRANCH_USER',
}

// User entity
export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  assigned_branch_ids: string[];
  organization_id?: string;
  active: boolean;
  last_login_at?: Date;
  created_at: Date;
  updated_at: Date;
}

// JWT payload
export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole | 'ADMIN' | 'USER';
  branchIds?: string[];
  isAdmin?: boolean; // Set to true for admin_users
}

// Authenticated request
export interface AuthRequest extends Request {
  user?: JWTPayload;
}

// OAuth scopes
export enum OAuthScope {
  PRODUCTS_READ = 'products.read',
  PRODUCTS_WRITE = 'products.write',
  PRODUCTS_MARKETING = 'products.marketing',
  BANNERS_READ = 'banners.read',
  BANNERS_WRITE = 'banners.write',
  ENQUIRIES_READ = 'enquiries.read',
  ENQUIRIES_WRITE = 'enquiries.write',
  ADMIN_ALL = 'admin.*',
}

// Inventory types
export enum InventoryType {
  SINGLE = 'SINGLE',
  QUANTITY = 'QUANTITY',
  INFINITE = 'INFINITE',
}

// Product visibility
export enum ProductVisibility {
  PUBLIC = 'public',
  PRIVATE = 'private',
}

// Enquiry status
export enum EnquiryStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  CLOSED = 'CLOSED',
}

// Media type
export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

// Attribute data types
export enum AttributeDataType {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  ENUM = 'ENUM',
  DATE = 'DATE',
  RICH_TEXT = 'RICH_TEXT',
  MEDIA = 'MEDIA',
  LIST = 'LIST',
}

// API Response
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    [key: string]: any;
  };
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

// Database entities
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_category_id?: string;
  sort_order: number;
  is_active: boolean;
  active: boolean;
  created_at: Date;
  updated_at: Date;
  product_count?: number;
}

export interface Dealer {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  website_url?: string;
  contact_email?: string;
  contact_phone?: string;
  is_active: boolean;
  active: boolean; // Added for consistency
  created_at: Date;
  updated_at: Date;
  showroom_count?: number;
  // New fields for enhanced features
  about_us_html?: string;
  contact_name?: string;
  contact_address?: string;
}

export interface Showroom {
  id: string;
  dealer_id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  contact_person?: string;
  contact_phone?: string;
  contact_email?: string;
  working_hours?: any;
  is_active: boolean;
  active: boolean; // Added for consistency
  created_at: Date;
  updated_at: Date;
  product_count?: number;
  dealer_name?: string;
}

export interface Product {
  id: string;
  category_id: string;
  dealer_id: string;
  name: string;
  slug: string;
  short_description?: string;
  long_description?: string;
  base_price?: number;
  mrp?: number; // Maximum Retail Price
  price?: string; // Selling Price (can be alphanumeric like "Contact for Price")
  discounted_price?: string; // Sale/Offer Price (can be alphanumeric)
  currency: string;
  inventory_type: InventoryType;
  total_quantity?: number;
  available_quantity?: number;
  attributes: any;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  visibility: ProductVisibility;
  lifecycle_flag?: string;
  is_active: boolean;
  inactive_reason?: string | null; // Why product is not visible (category/dealer inactive)
  created_at: Date;
  updated_at: Date;
}

export interface Flag {
  id: string;
  name: string;
  slug: string;
  color_hex?: string;
  icon_url?: string;
  display_priority: number;
  display_duration_days?: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Media {
  id: string;
  entity_type: string;
  entity_id: string;
  media_type: MediaType;
  url: string;
  thumbnail_url?: string;
  alt_text?: string;
  caption?: string;
  sort_order: number;
  file_size_bytes?: number;
  mime_type?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Enquiry {
  id: string;
  product_id: string;
  customer_id: string;
  showroom_id?: string;
  status: EnquiryStatus;
  message?: string;
  admin_notes?: string;
  assigned_to?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  phone_verified: boolean;
  city?: string;
  state?: string;
  country?: string;
  created_at: Date;
  updated_at: Date;
}

// Category Attribute Data Types
export enum CategoryAttributeDataType {
  TEXT = 'text',
  NUMBER = 'number',
  DROPDOWN = 'dropdown',
  BOOLEAN = 'boolean',
  DATE = 'date',
  TEXTAREA = 'textarea',
}

export interface CategoryAttribute {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  data_type: CategoryAttributeDataType;
  options?: string[]; // For dropdown type
  is_required: boolean;
  show_in_listing: boolean; // Only for root category attributes
  allow_filter: boolean; // Show in filter sidebar on user-facing site
  display_order: number;
  unit?: string; // e.g., "km", "liters", "kg"
  icon?: string; // Icon name (e.g., 'Calendar', 'Gauge', 'Fuel', 'Settings')
  active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProductAttribute {
  id: string;
  product_id: string;
  attribute_id: string;
  value: string;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  attribute?: CategoryAttribute;
}

