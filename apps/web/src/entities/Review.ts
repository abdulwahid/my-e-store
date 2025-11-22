// Define Review interface since it's not in shared types yet
export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  body?: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}