/**
 * Admin API Client
 * Handles all API calls for super admin operations with authentication
 */

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

interface VendorData {
  id?: string;
  name: string;
  slug: string;
  logoUrl?: string;
  coverUrl?: string;
  ownerEmail: string;
  status?: 'ACTIVE' | 'SUSPENDED';
}

interface UserData {
  id?: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'VENDOR_OWNER' | 'CUSTOMER';
  vendorId?: string;
}

interface ProductData {
  id?: string;
  title: string;
  slug: string;
  description?: string;
  categoryId: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  mainImage?: string;
  brand?: string;
  attributes?: Record<string, any>;
}

class AdminApiClient {
  private baseUrl: string;
  
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      };
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // ===== VENDOR MANAGEMENT =====
  
  async getVendors(params: PaginationParams = {}): Promise<ApiResponse<{ vendors: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);
    if (params.sort) queryParams.set('sort', params.sort);
    if (params.order) queryParams.set('order', params.order);

    return this.request(`/admin/vendors?${queryParams}`);
  }

  async getVendor(id: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/vendors/${id}`);
  }

  async createVendor(data: VendorData): Promise<ApiResponse<any>> {
    return this.request('/admin/vendors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateVendor(id: string, data: Partial<VendorData>): Promise<ApiResponse<any>> {
    return this.request(`/admin/vendors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateVendorStatus(id: string, status: 'ACTIVE' | 'SUSPENDED'): Promise<ApiResponse<any>> {
    return this.request(`/admin/vendors/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteVendor(id: string): Promise<ApiResponse<void>> {
    return this.request(`/admin/vendors/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== USER MANAGEMENT =====

  async getUsers(params: PaginationParams = {}): Promise<ApiResponse<{ users: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);
    if (params.sort) queryParams.set('sort', params.sort);
    if (params.order) queryParams.set('order', params.order);

    return this.request(`/admin/users?${queryParams}`);
  }

  async getUser(id: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/users/${id}`);
  }

  async createUser(data: UserData): Promise<ApiResponse<any>> {
    return this.request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: string, data: Partial<UserData>): Promise<ApiResponse<any>> {
    return this.request(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return this.request(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== PRODUCT MANAGEMENT =====

  async getProducts(params: PaginationParams = {}): Promise<ApiResponse<{ products: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);
    if (params.sort) queryParams.set('sort', params.sort);
    if (params.order) queryParams.set('order', params.order);

    return this.request(`/admin/products?${queryParams}`);
  }

  async getProduct(id: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/products/${id}`);
  }

  async updateProductStatus(id: string, status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'): Promise<ApiResponse<any>> {
    return this.request(`/admin/products/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    return this.request(`/admin/products/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== ORDER MANAGEMENT =====

  async getOrders(params: PaginationParams = {}): Promise<ApiResponse<{ orders: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);
    if (params.sort) queryParams.set('sort', params.sort);
    if (params.order) queryParams.set('order', params.order);

    return this.request(`/admin/orders?${queryParams}`);
  }

  async getOrder(id: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/orders/${id}`);
  }

  async updateOrderStatus(id: string, status: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // ===== PAYMENT MANAGEMENT =====

  async getPayments(params: PaginationParams = {}): Promise<ApiResponse<{ payments: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);

    return this.request(`/admin/payments?${queryParams}`);
  }

  async verifyPayment(id: string, approved: boolean, rejectionReason?: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/payments/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify({ 
        approved, 
        rejectionReason: approved ? undefined : rejectionReason 
      }),
    });
  }

  // ===== ANALYTICS =====

  async getAnalyticsOverview(): Promise<ApiResponse<any>> {
    return this.request('/admin/analytics/overview');
  }

  async getAnalyticsRevenue(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<ApiResponse<any>> {
    return this.request(`/admin/analytics/revenue?period=${period}`);
  }

  async getAnalyticsVendors(): Promise<ApiResponse<any>> {
    return this.request('/admin/analytics/vendors');
  }

  // ===== SETTINGS =====

  async getSettings(): Promise<ApiResponse<any>> {
    return this.request('/admin/settings');
  }

  async updateSettings(settings: Record<string, any>): Promise<ApiResponse<any>> {
    return this.request('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // ===== REVIEWS =====

  async getReviews(params: PaginationParams = {}): Promise<ApiResponse<{ reviews: any[]; total: number }>> {
    const queryParams = new URLSearchParams();
    if (params.page) queryParams.set('page', params.page.toString());
    if (params.limit) queryParams.set('limit', params.limit.toString());
    if (params.search) queryParams.set('search', params.search);

    return this.request(`/admin/reviews?${queryParams}`);
  }

  async approveReview(id: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/reviews/${id}/approve`, {
      method: 'POST',
    });
  }

  async rejectReview(id: string, reason?: string): Promise<ApiResponse<any>> {
    return this.request(`/admin/reviews/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  // ===== CATEGORIES =====

  async getCategories(): Promise<ApiResponse<any[]>> {
    return this.request('/admin/categories');
  }

  async createCategory(data: { name: string; slug: string; parentId?: string }): Promise<ApiResponse<any>> {
    return this.request('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id: string, data: { name?: string; slug?: string; parentId?: string }): Promise<ApiResponse<any>> {
    return this.request(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return this.request(`/admin/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // ===== BULK OPERATIONS =====

  async bulkUpdateVendors(ids: string[], action: 'activate' | 'suspend' | 'delete'): Promise<ApiResponse<any>> {
    return this.request('/admin/vendors/bulk', {
      method: 'POST',
      body: JSON.stringify({ ids, action }),
    });
  }

  async bulkUpdateProducts(ids: string[], action: 'publish' | 'archive' | 'delete'): Promise<ApiResponse<any>> {
    return this.request('/admin/products/bulk', {
      method: 'POST',
      body: JSON.stringify({ ids, action }),
    });
  }

  // ===== EXPORT =====

  async exportVendors(format: 'csv' | 'xlsx' = 'csv'): Promise<ApiResponse<{ downloadUrl: string }>> {
    return this.request(`/admin/export/vendors?format=${format}`);
  }

  async exportOrders(format: 'csv' | 'xlsx' = 'csv', dateRange?: { from: string; to: string }): Promise<ApiResponse<{ downloadUrl: string }>> {
    const params = new URLSearchParams({ format });
    if (dateRange) {
      params.set('from', dateRange.from);
      params.set('to', dateRange.to);
    }
    return this.request(`/admin/export/orders?${params}`);
  }
}

// Create and export singleton instance
export const adminApi = new AdminApiClient();
export default adminApi;
