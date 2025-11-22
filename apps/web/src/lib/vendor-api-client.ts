import { apiClient } from './api-client';

export interface VendorStats {
  products: {
    total: number;
    published: number;
    draft: number;
    archived: number;
  };
  revenue: {
    thisMonth: number;
    lastMonth: number;
    total: number;
    growth: number;
    averageOrderValue: number;
  };
  orders: {
    thisMonth: number;
    lastMonth: number;
    total: number;
    growth: number;
    pending?: number;
    fulfilled?: number;
  };
  performance: {
    commissionRate: number;
    monthlyGrowthRate: number;
    orderGrowthRate: number;
  };
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  mainImage?: string;
  brand?: string;
  price?: number;
  categoryId: string;
  seoTitle?: string;
  seoDescription?: string;
  tags?: string[];
  attributes?: Record<string, any>;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  skus?: {
    id: string;
    skuCode: string;
    price: number;
    costPrice?: number;
    compareAtPrice?: number;
    weight?: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
    };
    barcode?: string;
    inventory?: {
      id: string;
      quantity: number;
      lowStockThreshold: number;
      managed: boolean;
    };
  }[];
  media?: {
    id: string;
    url: string;
    filename: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'FULFILLED' | 'CANCELLED' | 'REFUNDED';
  paymentStatus: 'UNPAID' | 'PAID' | 'PARTIAL' | 'REFUNDED';
  total: number;
  vendorTotal: number;
  currency: string;
  trackingNumber?: string;
  subtotal?: number;
  tax?: number;
  shipping?: number;
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    titleSnapshot: string;
    sku?: {
      product?: {
        title: string;
        mainImage?: string;
      };
    };
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class VendorApiClient {
  private baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  async getDashboardStats(): Promise<VendorStats> {
    // Use Next.js API route proxy instead of direct backend call
    // This ensures auth cookies work properly across localhost:3000 and localhost:3001
    const response = await fetch('/api/vendors/dashboard/stats', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard stats');
    }
    
    const data = await response.json();
    return data.data;
  }

  async getProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    category?: string;
    sortBy?: string;
    sortOrder?: string;
  }): Promise<PaginatedResponse<Product>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.category) searchParams.append('category', params.category);
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder);

    const response = await apiClient.get<ApiResponse<{ products: Product[]; pagination: any }>>(
      `/vendors/products?${searchParams.toString()}`
    );
    
    const data = response.data.data;
    return {
      data: data.products,
      pagination: data.pagination
    };
  }

  async getProduct(id: string): Promise<Product> {
    const response = await apiClient.get<ApiResponse<Product>>(`/vendors/products/${id}`);
    return response.data.data;
  }

  async createProduct(productData: Partial<Product>): Promise<Product> {
    const response = await apiClient.post<ApiResponse<Product>>('/vendors/products', productData);
    return response.data.data;
  }

  async updateProduct(id: string, productData: Partial<Product>): Promise<Product> {
    const response = await apiClient.patch<ApiResponse<Product>>(`/vendors/products/${id}`, productData);
    return response.data.data;
  }

  async deleteProduct(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<ApiResponse<{ message: string }>>(`/vendors/products/${id}`);
    return response.data.data;
  }

  // Categories
  async getCategories(): Promise<{ id: string; name: string; slug: string }[]> {
    const response = await apiClient.get<ApiResponse<{ id: string; name: string; slug: string }[]>>('/categories');
    return response.data.data || response.data;
  }

  async getCategoriesWithSubcategories(): Promise<{ id: string; name: string; slug: string; children?: { id: string; name: string; slug: string }[] }[]> {
    const response = await apiClient.get<ApiResponse<any>>('/categories/with-subcategories');
    return response.data.data || response.data;
  }

  // Media
  async uploadMedia(file: File): Promise<{ id: string; url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<ApiResponse<any>>('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.data;
  }

  async getVendorMedia(): Promise<{ id: string; url: string; filename: string; mime: string; size: number }[]> {
    const response = await apiClient.get<ApiResponse<any>>('/media/vendor');
    return response.data.data || response.data;
  }

  async getOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: string;
    search?: string;
  }): Promise<PaginatedResponse<Order>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder);
    if (params?.search) searchParams.append('search', params.search);

    const response = await apiClient.get<ApiResponse<{ orders: Order[]; pagination: any }>>(
      `/vendors/orders?${searchParams.toString()}`
    );
    
    const data = response.data.data;
    return {
      data: data.orders,
      pagination: data.pagination
    };
  }

  async getOrder(id: string): Promise<Order> {
    const response = await apiClient.get<ApiResponse<Order>>(`/vendors/orders/${id}`);
    return response.data.data;
  }

  async updateOrderStatus(id: string, status: string): Promise<{ message: string; status: string }> {
    const response = await apiClient.patch<ApiResponse<{ message: string; status: string }>>(
      `/vendors/orders/${id}/status`,
      { status }
    );
    return response.data.data;
  }

  // Customers
  async getCustomers(query?: { page?: number; limit?: number; search?: string }): Promise<{
    customers: Array<{
      id: string;
      name: string;
      email: string;
      phone?: string;
      orderCount: number;
      totalSpent: number;
      lastOrderDate: string;
      createdAt: string;
    }>;
    pagination: { page: number; limit: number; total: number; pages: number };
    stats: { totalCustomers: number; avgOrders: number; totalRevenue: number };
  }> {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', query.page.toString());
    if (query?.limit) params.append('limit', query.limit.toString());
    if (query?.search) params.append('search', query.search);
    
    const response = await apiClient.get<ApiResponse<any>>(`/vendors/customers?${params.toString()}`);
    return response.data.data || response.data;
  }

  // Payments
  async getPaymentStats(query?: { period?: string; startDate?: string; endDate?: string }): Promise<{
    totalEarnings: string;
    totalCommission: string;
    netEarnings: string;
    commissionRate: number;
    orderCount: number;
    shippedOrders: number;
    pendingOrders: number;
    earningsChange: string;
    period: string;
    dateRange: { from: Date; to: Date };
  }> {
    const params = new URLSearchParams();
    if (query?.period) params.append('period', query.period);
    if (query?.startDate) params.append('startDate', query.startDate);
    if (query?.endDate) params.append('endDate', query.endDate);
    
    const response = await apiClient.get<ApiResponse<any>>(`/vendors/payments/stats?${params.toString()}`);
    return response.data.data || response.data;
  }

  async getPaymentTransactions(query?: { page?: number; limit?: number; status?: string }): Promise<{
    transactions: Array<{
      id: string;
      orderNumber: string;
      status: string;
      paymentStatus: string;
      createdAt: string;
      items: Array<{
        productName: string;
        quantity: number;
        unitPrice: number;
        total: number;
      }>;
      subtotal: number;
      commission: number;
      netAmount: number;
    }>;
    pagination: { page: number; limit: number; total: number; pages: number };
    commissionRate: number;
  }> {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', query.page.toString());
    if (query?.limit) params.append('limit', query.limit.toString());
    if (query?.status) params.append('status', query.status);
    
    const response = await apiClient.get<ApiResponse<any>>(`/vendors/payments/transactions?${params.toString()}`);
    return response.data.data || response.data;
  }

  async getBankAccount(): Promise<{
    bankName: string | null;
    accountHolder: string | null;
    accountNumber: string | null;
    routingNumber: string | null;
    hasAccount: boolean;
  }> {
    const response = await apiClient.get<ApiResponse<any>>('/vendors/payments/bank-account');
    return response.data.data || response.data;
  }

  async updateBankAccount(data: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    routingNumber?: string;
  }): Promise<{
    message: string;
    bankAccount: {
      bankName: string;
      accountHolder: string;
      accountNumber: string;
      routingNumber: string | null;
    };
  }> {
    const response = await apiClient.patch<ApiResponse<any>>('/vendors/payments/bank-account', data);
    return response.data.data || response.data;
  }
}

export const vendorApiClient = new VendorApiClient();
