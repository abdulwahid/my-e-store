export interface CreateOrderItemDto {
  productId: string;
  quantity: number;
  price: number;
}

export interface AddressDto {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
  shippingAddress: AddressDto;
  billingAddress: AddressDto;
  paymentMethod: string;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  totalAmount: number;
  userEmail: string;
}
