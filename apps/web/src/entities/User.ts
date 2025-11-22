// Re-export types from shared types
export type { User, Role } from '@my-store/types';

// Legacy enum exports for backward compatibility
export enum UserRole {
  ADMIN = 'SUPER_ADMIN',
  CUSTOMER = 'CUSTOMER'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}
