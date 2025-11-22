// Re-export types from shared types
export type { Vendor } from '@my-store/types';

// Export enum values for runtime use
export const VendorStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED'
} as const;