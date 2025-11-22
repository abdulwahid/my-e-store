/**
 * Standard API Response Utilities
 * 
 * Provides consistent response structure across all API endpoints
 * 
 * Success Response Format:
 * {
 *   ok: true,
 *   data: T,
 *   meta?: {
 *     pagination?: { page, limit, total, pages },
 *     message?: string,
 *     timestamp?: string,
 *     ...custom
 *   }
 * }
 * 
 * Error Response Format (handled by HttpExceptionFilter):
 * {
 *   ok: false,
 *   error: {
 *     code: string,
 *     message: string,
 *     details?: any
 *   },
 *   meta: {
 *     timestamp: string,
 *     path: string,
 *     method: string
 *   }
 * }
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiSuccessResponse<T = any> {
  ok: true;
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    message?: string;
    timestamp?: string;
    [key: string]: any;
  };
}

export interface ApiErrorResponse {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  meta: {
    timestamp: string;
    path: string;
    method: string;
    [key: string]: any;
  };
}

export type ApiResponse<T = any> = ApiSuccessResponse<T> | ApiErrorResponse;

/**
 * Creates a standardized success response
 * @param data - The response data
 * @param message - Optional success message
 * @param meta - Optional additional metadata
 */
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  meta?: Record<string, any>
): ApiSuccessResponse<T> {
  return {
    ok: true,
    data,
    ...(message || meta ? {
      meta: {
        ...(message ? { message } : {}),
        ...meta,
      }
    } : {}),
  };
}

/**
 * Creates a standardized paginated response
 * @param data - Array of items
 * @param pagination - Pagination metadata
 * @param message - Optional message
 * @param meta - Optional additional metadata
 */
export function createPaginatedResponse<T>(
  data: T[],
  pagination: PaginationMeta,
  message?: string,
  meta?: Record<string, any>
): ApiSuccessResponse<T[]> {
  return {
    ok: true,
    data,
    meta: {
      pagination,
      ...(message ? { message } : {}),
      ...meta,
    },
  };
}

/**
 * Creates a standardized response with both items and pagination
 * Useful when returning { items: [], pagination: {} } structure
 * @param items - Array of items
 * @param pagination - Pagination metadata
 * @param message - Optional message
 * @param meta - Optional additional metadata
 */
export function createPaginatedDataResponse<T>(
  items: T[],
  pagination: PaginationMeta,
  message?: string,
  meta?: Record<string, any>
): ApiSuccessResponse<{ items: T[]; pagination: PaginationMeta }> {
  return {
    ok: true,
    data: {
      items,
      pagination,
    },
    ...(message || meta ? {
      meta: {
        ...(message ? { message } : {}),
        ...meta,
      }
    } : {}),
  };
}

/**
 * Helper to calculate pagination metadata
 * @param page - Current page number
 * @param limit - Items per page
 * @param total - Total number of items
 */
export function createPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page: Number(page),
    limit: Number(limit),
    total: Number(total),
    pages: Math.ceil(total / limit),
  };
}

/**
 * Creates a success response for operations without data
 * @param message - Success message
 * @param meta - Optional additional metadata
 */
export function createMessageResponse(
  message: string,
  meta?: Record<string, any>
): ApiSuccessResponse<null> {
  return {
    ok: true,
    data: null,
    meta: {
      message,
      ...meta,
    },
  };
}

/**
 * Wraps existing response data in standard format if not already wrapped
 * Useful for ensuring consistency when data might come from different sources
 * @param data - Response data (can be already wrapped or raw)
 */
export function ensureApiResponse<T>(data: any): ApiSuccessResponse<T> {
  // If already wrapped with 'ok' property, return as is
  if (data && typeof data === 'object' && 'ok' in data) {
    return data as ApiSuccessResponse<T>;
  }

  // Otherwise wrap it
  return {
    ok: true,
    data: data as T,
  };
}

/**
 * Type guard to check if response is a success response
 */
export function isSuccessResponse(response: any): response is ApiSuccessResponse {
  return response && response.ok === true;
}

/**
 * Type guard to check if response is an error response
 */
export function isErrorResponse(response: any): response is ApiErrorResponse {
  return response && response.ok === false;
}

