import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, In } from 'typeorm';
import { User, Role } from '../entities/user.entity';
import { Vendor } from '../entities/vendor.entity';
import { Product } from '../entities/product.entity';
import { Order, OrderStatus, PaymentStatus } from '../entities/order.entity';
import { Payment } from '../entities/payment.entity';
import { Review } from '../entities/review.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
  ) {}

  // Analytics
  async getAnalyticsOverview(period: string) {
    const now = new Date();
    const startDate = new Date();
    const prevStartDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        prevStartDate.setDate(now.getDate() - 14);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        prevStartDate.setDate(now.getDate() - 60);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        prevStartDate.setDate(now.getDate() - 180);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
        prevStartDate.setDate(now.getDate() - 60);
    }

    const [
      currentOrders,
      previousOrders,
      totalUsers,
      previousUsers,
      activeVendors,
      previousVendors,
      totalProducts,
      previousProducts
    ] = await Promise.all([
      this.orderRepository.find({ where: { createdAt: Between(startDate, now) } }),
      this.orderRepository.find({ where: { createdAt: Between(prevStartDate, startDate) } }),
      this.userRepository.count({ where: { createdAt: Between(startDate, now) } }),
      this.userRepository.count({ where: { createdAt: Between(prevStartDate, startDate) } }),
      this.vendorRepository.count({ where: { createdAt: Between(startDate, now) } }),
      this.vendorRepository.count({ where: { createdAt: Between(prevStartDate, startDate) } }),
      this.productRepository.count({ where: { createdAt: Between(startDate, now) } }),
      this.productRepository.count({ where: { createdAt: Between(prevStartDate, startDate) } })
    ]);

    const currentRevenue = currentOrders.reduce((sum, order) => sum + order.total, 0);
    const previousRevenue = previousOrders.reduce((sum, order) => sum + order.total, 0);

    const revenueChange = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;
    const ordersChange = previousOrders.length > 0 ? ((currentOrders.length - previousOrders.length) / previousOrders.length) * 100 : 0;
    const usersChange = previousUsers > 0 ? ((totalUsers - previousUsers) / previousUsers) * 100 : 0;
    const vendorsChange = previousVendors > 0 ? ((activeVendors - previousVendors) / previousVendors) * 100 : 0;
    const productsChange = previousProducts > 0 ? ((totalProducts - previousProducts) / previousProducts) * 100 : 0;

    const currentConversion = totalUsers > 0 ? (currentOrders.length / totalUsers) * 100 : 0;
    const previousConversion = previousUsers > 0 ? (previousOrders.length / previousUsers) * 100 : 0;
    const conversionChange = previousConversion > 0 ? ((currentConversion - previousConversion) / previousConversion) * 100 : 0;

    return {
      totalRevenue: { value: currentRevenue, change: revenueChange },
      activeVendors: { value: activeVendors, change: vendorsChange },
      totalOrders: { value: currentOrders.length, change: ordersChange },
      totalUsers: { value: totalUsers, change: usersChange },
      totalProducts: { value: totalProducts, change: productsChange },
      conversionRate: { value: currentConversion, change: conversionChange }
    };
  }

  // Orders
  async getRecentOrders(limit: number = 10) {
    const orders = await this.orderRepository.find({
      relations: ['customer', 'items', 'items.sku', 'items.sku.product', 'items.sku.product.vendor'],
      order: { createdAt: 'DESC' },
      take: limit
    });

    return orders.map(order => {
      const firstItem = order.items && order.items[0];
      const vendor = firstItem?.sku?.product?.vendor;
      
      return {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || order.email || `Customer ${order.customerId}`,
        vendorName: vendor?.name || 'Multiple Vendors',
        total: order.total,
        status: order.status,
        createdAt: order.createdAt
      };
    });
  }

  async getOrders(page: number, limit: number, status?: string, search?: string) {
    const queryBuilder = this.orderRepository.createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.sku', 'sku')
      .leftJoinAndSelect('sku.product', 'product')
      .leftJoinAndSelect('product.vendor', 'vendor');

    if (status) {
      queryBuilder.where('order.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(order.orderNumber LIKE :search OR customer.name LIKE :search OR customer.email LIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [orders, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('order.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getOrder(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['customer', 'items', 'items.sku', 'items.sku.product', 'items.sku.product.vendor', 'shippingAddress', 'billingAddress', 'payments']
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(id: string, status: string) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    order.status = status as any;
    order.updatedAt = new Date();
    
    return this.orderRepository.save(order);
  }

  // Products
  async getProducts(page: number, limit: number, status?: string, search?: string, vendor?: string) {
    const queryBuilder = this.productRepository.createQueryBuilder('product')
      .leftJoinAndSelect('product.vendor', 'vendor')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.skus', 'skus')
      .leftJoinAndSelect('product.media', 'media');

    if (status) {
      queryBuilder.where('product.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(product.title LIKE :search OR product.description LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (vendor) {
      queryBuilder.andWhere('vendor.id = :vendor', { vendor });
    }

    const [products, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('product.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getProduct(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['vendor', 'category', 'skus', 'media', 'reviews']
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async updateProductStatus(id: string, status: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.status = status as any;
    product.updatedAt = new Date();
    
    return this.productRepository.save(product);
  }

  async approveProduct(id: string, adminId: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.isApproved = true;
    product.approvedAt = new Date();
    product.approvedBy = adminId;
    product.rejectionReason = null;
    product.updatedAt = new Date();
    
    return this.productRepository.save(product);
  }

  async rejectProduct(id: string, reason?: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    product.isApproved = false;
    product.approvedAt = null;
    product.approvedBy = null;
    product.rejectionReason = reason || 'Product rejected by admin';
    product.updatedAt = new Date();
    
    return this.productRepository.save(product);
  }

  async deleteProduct(id: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.remove(product);
    return { message: 'Product deleted successfully' };
  }

  // Payments
  async getPayments(page: number, limit: number, status?: string) {
    const queryBuilder = this.paymentRepository.createQueryBuilder('payment')
      .leftJoinAndSelect('payment.order', 'order')
      .leftJoinAndSelect('order.customer', 'customer');

    if (status) {
      queryBuilder.where('payment.status = :status', { status });
    }

    const [payments, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('payment.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getPayment(id: string) {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['order', 'order.customer', 'order.items']
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async verifyPayment(id: string, action: 'approve' | 'reject', notes?: string, adminId?: string) {
    const payment = await this.paymentRepository.findOne({ 
      where: { id },
      relations: ['order']
    });
    
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Update PAYMENT status (not order status)
    payment.status = action === 'approve' ? 'VERIFIED' : 'REJECTED';
    payment.verifiedBy = adminId || 'admin';
    payment.verifiedAt = new Date();
    
    if (notes) {
      payment.notes = payment.notes ? `${payment.notes}\n\nAdmin: ${notes}` : notes;
    }
    
    const updatedPayment = await this.paymentRepository.save(payment);

    // Update order status AND paymentStatus when payment is verified
    if (action === 'approve' && payment.order) {
      const order = payment.order;
      
      // Update order status if still pending
      if (order.status === OrderStatus.PENDING) {
        order.status = OrderStatus.PROCESSING; // Order status - payment verified, now processing
      }
      
      // IMPORTANT: Update order.paymentStatus so it shows correctly in order list
      order.paymentStatus = PaymentStatus.PAID;
      
      await this.orderRepository.save(order);
    } else if (action === 'reject' && payment.order) {
      // If payment rejected, keep paymentStatus as UNPAID
      const order = payment.order;
      order.paymentStatus = PaymentStatus.UNPAID;
      await this.orderRepository.save(order);
    }
    
    return updatedPayment;
  }

  // Reviews
  async getReviews(page: number, limit: number, status?: string, flagged?: boolean) {
    const queryBuilder = this.reviewRepository.createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .leftJoinAndSelect('review.product', 'product')
      .leftJoinAndSelect('product.vendor', 'vendor');

    // Use isApproved field instead of status
    if (status) {
      if (status === 'approved') {
        queryBuilder.where('review.isApproved = :isApproved', { isApproved: true });
      } else if (status === 'pending') {
        queryBuilder.where('review.isApproved = :isApproved', { isApproved: false });
      }
    }

    // Note: Review entity doesn't have flagged field, so we skip this filter
    // If needed in future, add flagged column to review entity

    const [reviews, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('review.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getReview(id: string) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user', 'product', 'product.vendor']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async moderateReview(id: string, action: 'approve' | 'reject' | 'flag', reason?: string) {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (action === 'approve') {
      review.isApproved = true;
      review.status = 'APPROVED' as any; // Update status enum as well
    } else if (action === 'reject') {
      review.isApproved = false;
      review.status = 'REJECTED' as any;
    } else if (action === 'flag') {
      review.isApproved = false;
      review.status = 'FLAGGED' as any;
    }

    if (reason) {
      review.moderationNotes = reason;
    }

    review.updatedAt = new Date();
    return this.reviewRepository.save(review);
  }

  // Security & Audit (Placeholder implementations)
  async getSecurityEvents(page: number, limit: number) {
    // This would typically query an audit log table
    return {
      data: [],
      pagination: { page, limit, total: 0, totalPages: 0 }
    };
  }

  async getActiveSessions() {
    // This would typically query active user sessions
    return [];
  }

  // Settings (Placeholder implementations)
  async getSettings() {
    // This would query system settings
    return {};
  }

  async updateSettings(settings: any) {
    // This would update system settings
    return settings;
  }

  // Reports
  async getSalesReport(period: string) {
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const orders = await this.orderRepository.find({
      where: { createdAt: Between(startDate, now) },
      relations: ['items']
    });

    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

    return {
      totalSales,
      totalOrders,
      averageOrderValue,
      orders: orders.slice(0, 10) // Recent 10 orders for the report
    };
  }

  async getVendorReport(period: string) {
    // Implementation for vendor performance report
    const vendors = await this.vendorRepository.find({
      relations: ['products']
    });

    return vendors.map(vendor => ({
      id: vendor.id,
      name: vendor.name,
      productsCount: vendor.products?.length || 0,
      totalRevenue: 0, // Would need to calculate from orders through products
      ordersCount: 0 // Would need to calculate from orders through products
    }));
  }

  async getCustomerReport(period: string) {
    // Implementation for customer analytics report
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const customers = await this.userRepository.find({
      where: { 
        role: Role.CUSTOMER,
        createdAt: Between(startDate, now)
      },
      relations: ['orders']
    });

    return {
      newCustomers: customers.length,
      totalCustomers: await this.userRepository.count({ where: { role: Role.CUSTOMER } }),
      topCustomers: customers
        .sort((a, b) => (b.orders?.length || 0) - (a.orders?.length || 0))
        .slice(0, 10)
        .map(customer => ({
          id: customer.id,
          name: customer.name,
          email: customer.email,
          ordersCount: customer.orders?.length || 0,
          totalSpent: customer.orders?.reduce((sum, order) => sum + order.total, 0) || 0
        }))
    };
  }

  // Commission
  async getCommissions(page: number, limit: number, vendor?: string, period?: string) {
    // This would query commission records
    return {
      data: [],
      pagination: { page, limit, total: 0, totalPages: 0 }
    };
  }

  async getCommissionSummary(period: string) {
    // This would calculate commission summary
    return {
      totalCommissions: 0,
      paidCommissions: 0,
      pendingCommissions: 0,
      averageCommissionRate: 0
    };
  }
}