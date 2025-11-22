import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus, PaymentStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { User, Role } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { SKU } from '../entities/sku.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { EmailsService } from '../emails/emails.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(SKU)
    private skuRepository: Repository<SKU>,
    private emailsService: EmailsService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const {
        items,
        subtotal,
        taxAmount,
        shippingAmount,
        discountAmount,
        totalAmount,
        userEmail,
      } = createOrderDto;

      // Find or create a guest user for this email
      let customer = await this.userRepository.findOne({
        where: { email: userEmail }
      });

      if (!customer) {
        // Create a guest user
        customer = this.userRepository.create({
          email: userEmail,
          name: createOrderDto.shippingAddress?.fullName || 'Guest User',
          passwordHash: 'guest-user-no-password', // Temporary password for guest users
          role: Role.CUSTOMER,
        });
        customer = await this.userRepository.save(customer);
      }
      
      // Generate order number
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // Create the order
      const order = this.orderRepository.create({
        orderNumber,
        customerId: customer.id,
        email: userEmail,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.UNPAID,
        subtotal: Number(subtotal) || 0,
        tax: Number(taxAmount) || 0,
        shipping: Number(shippingAmount) || 0,
        discount: Number(discountAmount) || 0,
        total: Number(totalAmount) || 0,
        currency: 'PKR',
        shippingAddressId: null,
        billingAddressId: null,
      });

      const savedOrder = await this.orderRepository.save(order);

      // Create order items with proper vendor associations
      const orderItems = [];
      for (const item of items) {
        try {
          // Try to find the product by ID (frontend sends productId in items)
          const product = await this.productRepository.findOne({
            where: { id: item.productId },
            relations: ['vendor', 'skus']
          });

          if (product && product.skus && product.skus.length > 0) {
            // Use the first available SKU for now
            const sku = product.skus[0];
            
            const orderItem = this.orderItemRepository.create({
              orderId: savedOrder.id,
              skuId: sku.id,
              vendorId: product.vendorId,
              quantity: item.quantity,
              unitPrice: item.price,
              titleSnapshot: product.title,
            });

            const savedOrderItem = await this.orderItemRepository.save(orderItem);
            orderItems.push(savedOrderItem);
            
            console.log(`Created OrderItem for product ${product.title} with vendor ${product.vendorId}`);
          } else {
            console.warn(`Product not found or no SKUs available for productId: ${item.productId}`);
          }
        } catch (error) {
          console.error(`Error creating order item for product ${item.productId}:`, error);
          // Continue with other items even if one fails
        }
      }

      console.log(`Created order ${savedOrder.orderNumber} with ${orderItems.length} items`);
      
      // Send order confirmation email - reload order with items
      try {
        const orderWithItems = await this.orderRepository.findOne({
          where: { id: savedOrder.id },
          relations: ['items']
        });
        
        if (orderWithItems) {
          await this.emailsService.sendOrderConfirmationEmail(orderWithItems, savedOrder.email);
          this.logger.log(`Order confirmation email sent for order ${savedOrder.orderNumber}`);
        }
      } catch (emailError) {
        this.logger.error(`Failed to send order confirmation email for order ${savedOrder.orderNumber}:`, emailError);
        // Don't fail the order creation if email fails
      }

      return {
        data: {
          id: savedOrder.id,
          orderNumber: savedOrder.orderNumber,
          email: savedOrder.email,
          status: savedOrder.status,
          total: savedOrder.total,
          customerId: savedOrder.customerId,
          itemsCreated: orderItems.length,
        },
        message: 'Order created successfully'
      };
    } catch (error) {
      console.error('Error creating order:', error);
      throw new Error(`Failed to create order: ${error.message}`);
    }
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, status, userEmail } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (userEmail) {
      queryBuilder.andWhere('order.userEmail = :userEmail', { userEmail });
    }

    const [orders, total] = await queryBuilder.getManyAndCount();

    return {
      orders,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByOrderNumberAndEmail(orderNumber: string, email: string) {
    const order = await this.orderRepository.findOne({
      where: { 
        orderNumber: orderNumber.toUpperCase(),
        email: email.toLowerCase()
      },
      relations: ['items', 'items.sku', 'items.sku.product', 'shippingAddress', 'billingAddress'],
    });

    if (!order) {
      throw new NotFoundException('Order not found or email does not match our records');
    }

    return order;
  }

  async findByEmail(email: string) {
    const orders = await this.orderRepository.find({
      where: { 
        email: email.toLowerCase()
      },
      relations: ['items'],
      order: {
        createdAt: 'DESC'
      }
    });

    // Return array directly - will be wrapped by interceptor as { ok: true, data: orders }
    return orders;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return this.orderRepository.save(order);
  }

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);
    order.status = status as OrderStatus;
    return this.orderRepository.save(order);
  }

  async remove(id: string) {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
    return { message: 'Order deleted successfully' };
  }
}
