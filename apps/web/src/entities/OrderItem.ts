// Define OrderItem interface for the web application
export interface OrderItem {
  id: string;
  orderId: string;
  skuId: string;
  quantity: number;
  unitPrice: number;
  titleSnapshot: string;
  vendorId: string;
  createdAt: Date;
  updatedAt: Date;
}