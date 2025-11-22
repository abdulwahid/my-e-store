// Re-export types from shared types
export type { PaymentStatus } from '@my-store/types';

// Define Payment interface since it's not in shared types yet
export interface Payment {
  id: string;
  orderId: string;
  provider: string;
  status: string;
  amount: number;
  currency: string;
  raw: any;
  createdAt: Date;
  updatedAt: Date;
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  BANK_TRANSFER = 'bank_transfer',
  CASH_ON_DELIVERY = 'cash_on_delivery'
}

export enum PaymentProofStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}