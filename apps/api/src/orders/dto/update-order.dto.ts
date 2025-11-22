import { CreateOrderDto } from './create-order.dto';

export type UpdateOrderDto = Partial<CreateOrderDto> & {
  status?: string;
  paymentStatus?: string;
};
