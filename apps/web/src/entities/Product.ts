// Re-export types from shared types
export type { Product } from '@my-store/types';

// Export enum values for runtime use
export const ProductStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED', 
  ARCHIVED: 'ARCHIVED'
} as const;