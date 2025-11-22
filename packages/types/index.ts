import { z } from 'zod';

// Enums
export const Role = z.enum(['SUPER_ADMIN', 'VENDOR_OWNER', 'CUSTOMER']);
export type Role = z.infer<typeof Role>;

export const VendorStatus = z.enum(['ACTIVE', 'SUSPENDED']);
export type VendorStatus = z.infer<typeof VendorStatus>;

export const ProductStatus = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);
export type ProductStatus = z.infer<typeof ProductStatus>;

export const OrderStatus = z.enum(['PENDING', 'PAID', 'FULFILLED', 'CANCELLED', 'REFUNDED']);
export type OrderStatus = z.infer<typeof OrderStatus>;

export const PaymentStatus = z.enum(['UNPAID', 'PAID', 'PARTIAL', 'REFUNDED']);
export type PaymentStatus = z.infer<typeof PaymentStatus>;

export const CouponType = z.enum(['PERCENT', 'FIXED']);
export type CouponType = z.infer<typeof CouponType>;

// Auth DTOs
export const LoginDto = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginDto = z.infer<typeof LoginDto>;

export const RegisterDto = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: Role.optional().default('CUSTOMER'),
});
export type RegisterDto = z.infer<typeof RegisterDto>;

// User DTOs
export const CreateUserDto = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  role: Role,
  vendorId: z.string().optional(),
});
export type CreateUserDto = z.infer<typeof CreateUserDto>;

// Vendor DTOs
export const CreateVendorDto = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  logoUrl: z.string().url().optional(),
  coverUrl: z.string().url().optional(),
  ownerEmail: z.string().email(),
});
export type CreateVendorDto = z.infer<typeof CreateVendorDto>;

export const UpdateVendorDto = CreateVendorDto.partial();
export type UpdateVendorDto = z.infer<typeof UpdateVendorDto>;

// Category DTOs
export const CreateCategoryDto = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  parentId: z.string().optional(),
});
export type CreateCategoryDto = z.infer<typeof CreateCategoryDto>;

export const UpdateCategoryDto = CreateCategoryDto.partial();
export type UpdateCategoryDto = z.infer<typeof UpdateCategoryDto>;

// Product DTOs
export const CreateProductDto = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.string(),
  mainImage: z.string().url().optional(),
  brand: z.string().optional(),
  attributes: z.record(z.any()).optional(),
});
export type CreateProductDto = z.infer<typeof CreateProductDto>;

export const UpdateProductDto = CreateProductDto.partial();
export type UpdateProductDto = z.infer<typeof UpdateProductDto>;

// SKU DTOs
export const CreateSkuDto = z.object({
  productId: z.string(),
  skuCode: z.string().min(1),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional(),
  currency: z.string().default('PKR'),
  taxRate: z.number().min(0).max(1).default(0),
  weight: z.number().positive().optional(),
  dimensions: z.record(z.any()).optional(),
  options: z.record(z.any()).optional(),
  barcode: z.string().optional(),
});
export type CreateSkuDto = z.infer<typeof CreateSkuDto>;

export const UpdateSkuDto = CreateSkuDto.partial();
export type UpdateSkuDto = z.infer<typeof UpdateSkuDto>;

// Cart DTOs
export const AddToCartDto = z.object({
  skuId: z.string(),
  quantity: z.number().int().positive(),
});
export type AddToCartDto = z.infer<typeof AddToCartDto>;

export const UpdateCartItemDto = z.object({
  quantity: z.number().int().min(0),
});
export type UpdateCartItemDto = z.infer<typeof UpdateCartItemDto>;

// Order DTOs
export const CreateOrderDto = z.object({
  shippingAddressId: z.string(),
  billingAddressId: z.string().optional(),
  couponCode: z.string().optional(),
});
export type CreateOrderDto = z.infer<typeof CreateOrderDto>;

// Address DTOs
export const CreateAddressDto = z.object({
  name: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  country: z.string().min(1),
  postalCode: z.string().min(1),
  phone: z.string().optional(),
  isDefault: z.boolean().default(false),
});
export type CreateAddressDto = z.infer<typeof CreateAddressDto>;

export const UpdateAddressDto = CreateAddressDto.partial();
export type UpdateAddressDto = z.infer<typeof UpdateAddressDto>;

// Coupon DTOs
export const CreateCouponDto = z.object({
  code: z.string().min(1),
  type: CouponType,
  value: z.number().positive(),
  startsAt: z.date().optional(),
  endsAt: z.date().optional(),
  usageLimit: z.number().int().positive().optional(),
  minSubtotal: z.number().positive().optional(),
});
export type CreateCouponDto = z.infer<typeof CreateCouponDto>;

export const UpdateCouponDto = CreateCouponDto.partial();
export type UpdateCouponDto = z.infer<typeof UpdateCouponDto>;

// Review DTOs
export const CreateReviewDto = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  body: z.string().optional(),
});
export type CreateReviewDto = z.infer<typeof CreateReviewDto>;

// API Response Types
export const ApiResponse = z.object({
  ok: z.boolean(),
  data: z.any().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
  }).optional(),
  meta: z.record(z.any()).optional(),
});
export type ApiResponse<T = any> = {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: Record<string, any>;
};

// Query DTOs
export const PaginationDto = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});
export type PaginationDto = z.infer<typeof PaginationDto>;

export const ProductSearchDto = PaginationDto.extend({
  q: z.string().optional(),
  category: z.string().optional(),
  vendor: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc']).optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
});
export type ProductSearchDto = z.infer<typeof ProductSearchDto>;

// File Upload DTOs
export const PresignUrlDto = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  size: z.number().int().positive(),
});
export type PresignUrlDto = z.infer<typeof PresignUrlDto>;

export const PresignUrlResponse = z.object({
  uploadUrl: z.string().url(),
  key: z.string(),
  publicUrl: z.string().url(),
});
export type PresignUrlResponse = z.infer<typeof PresignUrlResponse>;

// Entity Types (matching Prisma models)
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  vendorId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vendor {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  coverUrl: string | null;
  status: VendorStatus;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  vendorId: string;
  title: string;
  slug: string;
  description: string | null;
  categoryId: string;
  status: ProductStatus;
  mainImage: string | null;
  brand: string | null;
  attributes: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SKU {
  id: string;
  productId: string;
  skuCode: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  taxRate: number;
  weight: number | null;
  dimensions: Record<string, any> | null;
  options: Record<string, any> | null;
  barcode: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Cart {
  id: string;
  userId: string | null;
  sessionKey: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  id: string;
  cartId: string;
  skuId: string;
  quantity: number;
  unitPriceSnapshot: number;
  vendorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  email: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  shippingAddressId: string;
  billingAddressId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  id: string;
  userId: string | null;
  vendorId: string | null;
  name: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}
