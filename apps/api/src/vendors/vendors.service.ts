import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Vendor, VendorStatus } from '../entities/vendor.entity';
import { User, Role } from '../entities/user.entity';
import { Product, ProductStatus } from '../entities/product.entity';
import { SKU } from '../entities/sku.entity';
import { Inventory } from '../entities/inventory.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Order, OrderStatus, PaymentStatus } from '../entities/order.entity';
import { Media } from '../entities/media.entity';
import { CreateVendorDto, UpdateVendorDto } from './dto/vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorRepository: Repository<Vendor>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(SKU)
    private skuRepository: Repository<SKU>,
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Media)
    private mediaRepository: Repository<Media>,
    private dataSource: DataSource,
  ) {}

  async create(data: CreateVendorDto): Promise<Vendor> {
    // Check if vendor slug already exists
    const existingVendor = await this.vendorRepository.findOne({
      where: { slug: data.slug },
    });

    if (existingVendor) {
      throw new ConflictException('Vendor with this slug already exists');
    }

    // Check if owner email exists
    let owner = await this.userRepository.findOne({
      where: { email: data.ownerEmail },
    });

    // If user exists, check if they're already a vendor owner
    if (owner && owner.vendorId) {
      throw new ConflictException('User is already associated with a vendor');
    }

    // Create vendor and handle user creation/update
    return await this.dataSource.transaction(async (manager) => {
      // If user doesn't exist, create them
      if (!owner) {
        const bcrypt = require('bcrypt');
        const defaultPassword = data.ownerPassword || 'TempPassword123!';
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);

        owner = manager.create(User, {
          email: data.ownerEmail,
          passwordHash: hashedPassword,
          name: data.ownerName || data.name + ' Owner',
          role: Role.CUSTOMER, // Will be updated to VENDOR_OWNER below
          vendorId: null,
        });

        owner = await manager.save(owner);
      }

      // Create vendor
      const newVendor = manager.create(Vendor, {
        name: data.name,
        slug: data.slug,
        logoUrl: data.logoUrl,
        coverUrl: data.coverUrl,
        ownerId: owner.id,
        status: VendorStatus.ACTIVE,
        // Business Information
        businessType: data.businessType,
        description: data.description,
        phone: data.phone,
        website: data.website,
        // Contact Information
        contactName: data.contactName,
        contactPosition: data.contactPosition,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        // Business Address
        street: data.street,
        city: data.city,
        state: data.state,
        country: data.country,
        zipCode: data.zipCode,
        // Business Details
        taxId: data.taxId,
        businessLicense: data.businessLicense,
        establishedYear: data.establishedYear,
        employeeCount: data.employeeCount,
        // Banking Information
        bankName: data.bankName,
        accountHolder: data.accountHolder,
        accountNumber: data.accountNumber,
        routingNumber: data.routingNumber,
        // Settings
        commissionRate: data.commissionRate || 8.0,
        autoApprove: data.autoApprove || false,
        emailNotifications: data.emailNotifications || true,
      });

      const savedVendor = await manager.save(newVendor);

      // Update owner to be vendor owner and associate with vendor
      await manager.update(User, owner.id, {
        role: Role.VENDOR_OWNER,
        vendorId: savedVendor.id,
      });

      // Return vendor with owner relation
      return await manager.findOne(Vendor, {
        where: { id: savedVendor.id },
        relations: ['owner'],
      });
    });
  }

  async findAll(): Promise<Vendor[]> {
    return this.vendorRepository.find({
      relations: ['owner', 'products', 'staff'],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        coverUrl: true,
        status: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        // Business Information
        businessType: true,
        description: true,
        phone: true,
        website: true,
        // Contact Information
        contactName: true,
        contactPosition: true,
        contactEmail: true,
        contactPhone: true,
        // Business Address
        street: true,
        city: true,
        state: true,
        country: true,
        zipCode: true,
        // Business Details
        taxId: true,
        businessLicense: true,
        establishedYear: true,
        employeeCount: true,
        // Banking Information
        bankName: true,
        accountHolder: true,
        accountNumber: true,
        routingNumber: true,
        // Settings
        commissionRate: true,
        autoApprove: true,
        emailNotifications: true,
        owner: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findById(id: string): Promise<Vendor | null> {
    return this.vendorRepository.findOne({
      where: { id },
      relations: ['owner', 'staff', 'products', 'orderItems'],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        coverUrl: true,
        status: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        // Business Information
        businessType: true,
        description: true,
        phone: true,
        website: true,
        // Contact Information
        contactName: true,
        contactPosition: true,
        contactEmail: true,
        contactPhone: true,
        // Business Address
        street: true,
        city: true,
        state: true,
        country: true,
        zipCode: true,
        // Business Details
        taxId: true,
        businessLicense: true,
        establishedYear: true,
        employeeCount: true,
        // Banking Information
        bankName: true,
        accountHolder: true,
        accountNumber: true,
        routingNumber: true,
        // Settings
        commissionRate: true,
        autoApprove: true,
        emailNotifications: true,
        owner: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
        staff: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    });
  }

  async findPublic(): Promise<Vendor[]> {
    return this.vendorRepository.find({
      where: { status: VendorStatus.ACTIVE },
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        description: true,
        businessType: true,
      },
      order: { name: 'ASC' },
    });
  }

  async findBySlug(slug: string): Promise<Vendor | null> {
    return this.vendorRepository.findOne({
      where: { slug },
      relations: ['owner'],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        coverUrl: true,
        status: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    });
  }

  async update(id: string, data: UpdateVendorDto): Promise<Vendor> {
    const vendor = await this.findById(id);
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    // Check slug uniqueness if being updated
    if (data.slug && data.slug !== vendor.slug) {
      const existingVendor = await this.vendorRepository.findOne({
        where: { slug: data.slug },
      });

      if (existingVendor) {
        throw new ConflictException('Vendor with this slug already exists');
      }
    }

    await this.vendorRepository.update(id, data);
    
    return this.vendorRepository.findOne({
      where: { id },
      relations: ['owner'],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        coverUrl: true,
        status: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    });
  }

  async updateStatus(id: string, status: VendorStatus): Promise<Vendor> {
    const vendor = await this.findById(id);
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    await this.vendorRepository.update(id, { status });
    
    return this.vendorRepository.findOne({
      where: { id },
      relations: ['owner'],
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        coverUrl: true,
        status: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      },
    });
  }

  async delete(id: string): Promise<void> {
    const vendor = await this.findById(id);
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    await this.dataSource.transaction(async (manager) => {
      // Remove vendor association from users
      await manager.update(User, { vendorId: id }, { vendorId: null, role: Role.CUSTOMER });

      // Delete vendor
      await manager.delete(Vendor, { id });
    });
  }

  async getStats() {
    const [totalVendors, activeVendors, suspendedVendors] = await Promise.all([
      this.vendorRepository.count(),
      this.vendorRepository.count({ where: { status: VendorStatus.ACTIVE } }),
      this.vendorRepository.count({ where: { status: VendorStatus.SUSPENDED } }),
    ]);

    // TODO: Calculate actual total revenue and average commission from orders and vendor commissions
    const totalRevenue = 0; // This would come from aggregating orders
    const averageCommission = 10.0; // Default commission rate - would be calculated from vendor commission settings
    const pendingVendors = 0; // No PENDING status in the current enum

    return {
      total: totalVendors,
      active: activeVendors,
      suspended: suspendedVendors,
      pending: pendingVendors,
      totalRevenue,
      averageCommission,
    };
  }

  async getDashboardStats(vendorId: string) {
    // Get vendor to verify it exists
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    // Get current date ranges for comparison
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get product counts
    const [totalProducts, publishedProducts, draftProducts] = await Promise.all([
      this.productRepository.count({ where: { vendorId } }),
      this.productRepository.count({ 
        where: { vendorId, status: ProductStatus.PUBLISHED } 
      }),
      this.productRepository.count({ 
        where: { vendorId, status: ProductStatus.DRAFT } 
      }),
    ]);

    // Get order statistics for this month
    const thisMonthOrderItems = await this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .where('orderItem.vendorId = :vendorId', { vendorId })
      .andWhere('order.createdAt >= :startOfMonth', { startOfMonth })
      .andWhere('order.status != :cancelled', { cancelled: OrderStatus.CANCELLED })
      .getMany();

    // Get order statistics for last month for comparison
    const lastMonthOrderItems = await this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .where('orderItem.vendorId = :vendorId', { vendorId })
      .andWhere('order.createdAt >= :startOfLastMonth', { startOfLastMonth })
      .andWhere('order.createdAt <= :endOfLastMonth', { endOfLastMonth })
      .andWhere('order.status != :cancelled', { cancelled: OrderStatus.CANCELLED })
      .getMany();

    // Calculate revenue for this month
    const thisMonthRevenue = thisMonthOrderItems.reduce((total, item) => {
      return total + (parseFloat(item.unitPrice.toString()) * item.quantity);
    }, 0);

    // Calculate revenue for last month
    const lastMonthRevenue = lastMonthOrderItems.reduce((total, item) => {
      return total + (parseFloat(item.unitPrice.toString()) * item.quantity);
    }, 0);

    // Calculate revenue growth
    const revenueGrowth = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : thisMonthRevenue > 0 ? 100 : 0;

    // Get total orders count (unique order IDs)
    const thisMonthOrderIds = new Set(thisMonthOrderItems.map(item => item.orderId));
    const lastMonthOrderIds = new Set(lastMonthOrderItems.map(item => item.orderId));
    
    const thisMonthOrdersCount = thisMonthOrderIds.size;
    const lastMonthOrdersCount = lastMonthOrderIds.size;

    // Calculate orders growth
    const ordersGrowth = lastMonthOrdersCount > 0 
      ? ((thisMonthOrdersCount - lastMonthOrdersCount) / lastMonthOrdersCount) * 100 
      : thisMonthOrdersCount > 0 ? 100 : 0;

    // Get total lifetime stats
    const allOrderItems = await this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .where('orderItem.vendorId = :vendorId', { vendorId })
      .andWhere('order.status != :cancelled', { cancelled: OrderStatus.CANCELLED })
      .getMany();

    const totalRevenue = allOrderItems.reduce((total, item) => {
      return total + (parseFloat(item.unitPrice.toString()) * item.quantity);
    }, 0);

    const totalOrderIds = new Set(allOrderItems.map(item => item.orderId));
    const totalOrders = totalOrderIds.size;

    // Calculate average order value
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      // Product statistics
      products: {
        total: totalProducts,
        published: publishedProducts,
        draft: draftProducts,
        archived: totalProducts - publishedProducts - draftProducts,
      },
      
      // Revenue statistics
      revenue: {
        thisMonth: thisMonthRevenue,
        lastMonth: lastMonthRevenue,
        total: totalRevenue,
        growth: revenueGrowth,
        averageOrderValue,
      },
      
      // Orders statistics
      orders: {
        thisMonth: thisMonthOrdersCount,
        lastMonth: lastMonthOrdersCount,
        total: totalOrders,
        growth: ordersGrowth,
      },
      
      // Performance metrics
      performance: {
        commissionRate: vendor.commissionRate || 8.0,
        monthlyGrowthRate: revenueGrowth,
        orderGrowthRate: ordersGrowth,
      },
    };
  }

  // Product Management Methods
  async getVendorProducts(vendorId: string, query: any) {
    const { page = 1, limit = 10, search, status, category } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.skus', 'skus')
      .where('product.vendorId = :vendorId', { vendorId });

    if (search) {
      queryBuilder.andWhere(
        '(product.title LIKE :search OR product.slug LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status) {
      queryBuilder.andWhere('product.status = :status', { status });
    }

    if (category) {
      queryBuilder.andWhere('category.id = :category', { category });
    }

    const [products, total] = await queryBuilder
      .orderBy('product.updatedAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async createProduct(vendorId: string, productData: any) {
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    // Create a slug from title
    const slug = productData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Separate defaultSku and other special fields from product data
    const { defaultSku, stock, lowStockThreshold, mediaUrls, ...productFields } = productData;

    // Create product
    const product = this.productRepository.create({
      ...productFields,
      slug,
      vendorId,
      mainImage: mediaUrls && mediaUrls.length > 0 ? mediaUrls[0] : null,
    });

    const savedProducts = await this.productRepository.save(product);
    const savedProduct = Array.isArray(savedProducts) ? savedProducts[0] : savedProducts;

    // Create media records if provided
    if (mediaUrls && mediaUrls.length > 0) {
      const mediaRecords = mediaUrls.map((url: string, index: number) => 
        this.mediaRepository.create({
          productId: savedProduct.id,
          vendorId,
          url,
          filename: url.split('/').pop() || `image-${index + 1}`,
          mime: 'image/jpeg', // Default, could be enhanced to detect actual MIME type
          size: 0, // We don't have size info from URLs, could be enhanced
        })
      );
      await this.mediaRepository.save(mediaRecords);
    }

    // Create default SKU if provided
    if (defaultSku) {
      const sku = this.skuRepository.create({
        productId: savedProduct.id,
        skuCode: defaultSku.skuCode,
        price: defaultSku.price,
        costPrice: defaultSku.costPrice,
        compareAtPrice: defaultSku.compareAtPrice,
        weight: defaultSku.weight,
        dimensions: defaultSku.dimensions,
        barcode: defaultSku.barcode,
      });
      const savedSku = await this.skuRepository.save(sku);

      // Create inventory record
      if (stock !== undefined) {
        const inventory = this.inventoryRepository.create({
          skuId: savedSku.id,
          quantity: stock || 0,
          lowStockThreshold: lowStockThreshold || 5,
        });
        await this.inventoryRepository.save(inventory);
      }
    }

    return savedProduct;
  }

  async getProduct(vendorId: string, productId: string) {
    const product = await this.productRepository.findOne({
      where: { id: productId, vendorId },
      relations: ['category', 'skus', 'media', 'reviews'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async updateProduct(vendorId: string, productId: string, updateData: any) {
    const product = await this.productRepository.findOne({
      where: { id: productId, vendorId },
      relations: ['skus'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Separate defaultSku and other special fields from product data
    const { defaultSku, stock, lowStockThreshold, mediaUrls, ...productFields } = updateData;

    // Update product fields only
    await this.productRepository.update(productId, productFields);

    // Handle media updates if provided
    if (mediaUrls !== undefined) {
      // First, delete existing media for this product
      await this.mediaRepository.delete({ productId });

      // Create new media records for all provided URLs
      if (mediaUrls && mediaUrls.length > 0) {
        const mediaRecords = mediaUrls.map((url: string, index: number) => 
          this.mediaRepository.create({
            productId,
            vendorId: product.vendorId,
            url,
            filename: url.split('/').pop() || `image-${index + 1}`,
            mime: 'image/jpeg', // Default, could be enhanced to detect actual MIME type
            size: 0, // We don't have size info from URLs, could be enhanced
          })
        );
        await this.mediaRepository.save(mediaRecords);

        // Update the main image if we have URLs
        if (mediaUrls.length > 0) {
          await this.productRepository.update(productId, {
            mainImage: mediaUrls[0]
          });
        }
      } else {
        // If no media URLs provided, clear the main image
        await this.productRepository.update(productId, {
          mainImage: null
        });
      }
    }

    // Update SKU if provided
    if (defaultSku && product.skus && product.skus.length > 0) {
      const existingSku = product.skus[0]; // Update the first/main SKU
      await this.skuRepository.update(existingSku.id, {
        skuCode: defaultSku.skuCode,
        price: defaultSku.price,
        costPrice: defaultSku.costPrice,
        compareAtPrice: defaultSku.compareAtPrice,
        weight: defaultSku.weight,
        dimensions: defaultSku.dimensions,
        barcode: defaultSku.barcode,
      });

      // Update inventory if stock is provided
      if (stock !== undefined) {
        const inventory = await this.inventoryRepository.findOne({
          where: { skuId: existingSku.id }
        });
        
        if (inventory) {
          await this.inventoryRepository.update(inventory.id, {
            quantity: stock,
            lowStockThreshold: lowStockThreshold || inventory.lowStockThreshold,
          });
        } else {
          // Create inventory if it doesn't exist
          const newInventory = this.inventoryRepository.create({
            skuId: existingSku.id,
            quantity: stock || 0,
            lowStockThreshold: lowStockThreshold || 5,
          });
          await this.inventoryRepository.save(newInventory);
        }
      }
    } else if (defaultSku) {
      // Create new SKU if none exists
      const sku = this.skuRepository.create({
        productId: productId,
        skuCode: defaultSku.skuCode,
        price: defaultSku.price,
        costPrice: defaultSku.costPrice,
        compareAtPrice: defaultSku.compareAtPrice,
        weight: defaultSku.weight,
        dimensions: defaultSku.dimensions,
        barcode: defaultSku.barcode,
      });
      const savedSku = await this.skuRepository.save(sku);

      // Create inventory record
      if (stock !== undefined) {
        const inventory = this.inventoryRepository.create({
          skuId: savedSku.id,
          quantity: stock || 0,
          lowStockThreshold: lowStockThreshold || 5,
        });
        await this.inventoryRepository.save(inventory);
      }
    }
    
    return await this.productRepository.findOne({
      where: { id: productId },
      relations: ['category', 'skus', 'media'],
    });
  }

  async deleteProduct(vendorId: string, productId: string) {
    const product = await this.productRepository.findOne({
      where: { id: productId, vendorId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepository.delete(productId);
    
    return { message: 'Product deleted successfully' };
  }

  // Order Management Methods
  async getVendorOrders(vendorId: string, query: any) {
    const { page = 1, limit = 10, status, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoinAndSelect('orderItem.order', 'order')
      .leftJoinAndSelect('orderItem.sku', 'sku')
      .leftJoinAndSelect('sku.product', 'product')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.shippingAddress', 'shippingAddress')
      .where('orderItem.vendorId = :vendorId', { vendorId });

    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const [orderItems, total] = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Group order items by order
    const ordersMap = new Map();
    orderItems.forEach(item => {
      const orderId = item.order.id;
      if (!ordersMap.has(orderId)) {
        ordersMap.set(orderId, {
          ...item.order,
          items: [],
          vendorTotal: 0,
        });
      }
      
      const order = ordersMap.get(orderId);
      order.items.push(item);
      order.vendorTotal += parseFloat(item.unitPrice.toString()) * item.quantity;
    });

    const orders = Array.from(ordersMap.values());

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

  async getOrder(vendorId: string, orderId: string) {
    const orderItems = await this.orderItemRepository.find({
      where: { orderId, vendorId },
      relations: ['order', 'sku', 'sku.product', 'order.customer', 'order.shippingAddress', 'order.billingAddress'],
    });

    if (!orderItems.length) {
      throw new NotFoundException('Order not found');
    }

    const order = orderItems[0].order;
    const vendorTotal = orderItems.reduce((total, item) => {
      return total + (parseFloat(item.unitPrice.toString()) * item.quantity);
    }, 0);

    return {
      ...order,
      items: orderItems,
      vendorTotal,
    };
  }

  async updateOrderStatus(vendorId: string, orderId: string, statusData: any) {
    // Define statuses vendors are allowed to update
    const allowedVendorStatuses = [
      OrderStatus.PENDING,
      OrderStatus.PROCESSING,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.FULFILLED
    ];

    // Check if vendor is trying to set a restricted status
    if (!allowedVendorStatuses.includes(statusData.status)) {
      throw new BadRequestException(
        'Vendors can only update operational statuses (Processing, Shipped, Delivered, Fulfilled)'
      );
    }

    const orderItems = await this.orderItemRepository.find({
      where: { orderId, vendorId },
      relations: ['order'],
    });

    if (!orderItems.length) {
      throw new NotFoundException('Order not found');
    }

    // Update the order status
    const order = orderItems[0].order;
    await this.orderRepository.update(order.id, {
      status: statusData.status
    });

    return {
      message: 'Order status updated successfully',
      status: statusData.status
    };
  }

  // Customer Management Methods
  async getVendorCustomers(vendorId: string, query: any) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    // Step 1: Get distinct customer IDs for this vendor
    const customerIdsQuery = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .select('DISTINCT order.customerId', 'customerId')
      .leftJoin('orderItem.order', 'order')
      .where('orderItem.vendorId = :vendorId', { vendorId });

    if (search) {
      customerIdsQuery.andWhere(
        '(customer.name LIKE :search OR customer.email LIKE :search)',
        { search: `%${search}%` }
      );
    }

    const customerIds = await customerIdsQuery.getRawMany();
    const customerIdList = customerIds.map(c => c.customerId);

    if (customerIdList.length === 0) {
      return {
        customers: [],
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: 0,
          pages: 0,
        },
      };
    }

    // Step 2: Get user details for these customers
    const customersQuery = this.userRepository
      .createQueryBuilder('customer')
      .where('customer.id IN (:...ids)', { ids: customerIdList });

    const [customers, total] = await customersQuery
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Step 3: Calculate stats for each customer
    const customersWithStats = await Promise.all(
      customers.map(async (customer) => {
        // Count orders
        const orderCount = await this.orderItemRepository
          .createQueryBuilder('orderItem')
          .leftJoin('orderItem.order', 'order')
          .where('orderItem.vendorId = :vendorId', { vendorId })
          .andWhere('order.customerId = :customerId', { customerId: customer.id })
          .select('COUNT(DISTINCT order.id)', 'count')
          .getRawOne();

        // Calculate total spent
        const totalSpentResult = await this.orderItemRepository
          .createQueryBuilder('orderItem')
          .leftJoin('orderItem.order', 'order')
          .where('orderItem.vendorId = :vendorId', { vendorId })
          .andWhere('order.customerId = :customerId', { customerId: customer.id })
          .select('SUM(orderItem.quantity * orderItem.unitPrice)', 'total')
          .getRawOne();

        // Get last order date
        const lastOrderResult = await this.orderItemRepository
          .createQueryBuilder('orderItem')
          .leftJoin('orderItem.order', 'order')
          .where('orderItem.vendorId = :vendorId', { vendorId })
          .andWhere('order.customerId = :customerId', { customerId: customer.id })
          .select('MAX(order.createdAt)', 'lastOrder')
          .getRawOne();

        return {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: null,
          orderCount: parseInt(orderCount?.count || '0'),
          totalSpent: parseFloat(totalSpentResult?.total || '0'),
          lastOrderDate: lastOrderResult?.lastOrder || null,
        };
      })
    );

    return {
      customers: customersWithStats,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Payment Management Methods
  async getPaymentStats(vendorId: string, query: any) {
    const { startDate, endDate } = query;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .where('orderItem.vendorId = :vendorId', { vendorId })
      .andWhere('order.paymentStatus = :status', { status: PaymentStatus.PAID });

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const orderItems = await queryBuilder
      .leftJoinAndSelect('orderItem.order', 'orderWithDetails')
      .getMany();

    // Get vendor to get commission rate
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    const commissionRate = vendor?.commissionRate || 10;

    // Calculate totals
    let totalEarnings = 0;
    let shippedOrders = 0;
    let pendingOrders = 0;

    const processedOrders = new Set();

    orderItems.forEach(item => {
      const orderId = item.order.id;
      if (!processedOrders.has(orderId)) {
        processedOrders.add(orderId);
        if (item.order.status === OrderStatus.SHIPPED || item.order.status === OrderStatus.DELIVERED) {
          shippedOrders++;
        } else {
          pendingOrders++;
        }
      }

      const itemTotal = parseFloat(item.unitPrice.toString()) * item.quantity;
      totalEarnings += itemTotal;
    });

    const commission = (totalEarnings * commissionRate) / 100;
    const netEarnings = totalEarnings - commission;

    return {
      totalEarnings,
      commission,
      netEarnings,
      shippedOrders,
      pendingOrders,
      commissionRate,
    };
  }

  async getPaymentTransactions(vendorId: string, query: any) {
    const { page = 1, limit = 10, status } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoinAndSelect('orderItem.order', 'order')
      .leftJoinAndSelect('orderItem.sku', 'sku')
      .leftJoinAndSelect('sku.product', 'product')
      .leftJoinAndSelect('order.customer', 'customer')
      .where('orderItem.vendorId = :vendorId', { vendorId })
      .andWhere('order.paymentStatus = :paymentStatus', { paymentStatus: PaymentStatus.PAID });

    if (status === 'shipped') {
      queryBuilder.andWhere('(order.status = :shipped OR order.status = :delivered)', {
        shipped: OrderStatus.SHIPPED,
        delivered: OrderStatus.DELIVERED,
      });
    } else if (status === 'pending') {
      queryBuilder.andWhere('order.status NOT IN (:...statuses)', {
        statuses: [OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.FULFILLED],
      });
    }

    const [orderItems, total] = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Get vendor to get commission rate
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    const commissionRate = vendor?.commissionRate || 10;

    // Group by order
    const ordersMap = new Map();
    orderItems.forEach(item => {
      const orderId = item.order.id;
      if (!ordersMap.has(orderId)) {
        ordersMap.set(orderId, {
          order: item.order,
          items: [],
          subtotal: 0,
        });
      }

      const orderData = ordersMap.get(orderId);
      const itemTotal = parseFloat(item.unitPrice.toString()) * item.quantity;

      orderData.items.push({
        productName: item.sku?.product?.title || 'Unknown Product',
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice.toString()),
        total: itemTotal,
      });

      orderData.subtotal += itemTotal;
    });

    // Format transactions
    const transactions = Array.from(ordersMap.values()).map(({ order, items, subtotal }) => {
      const commission = (subtotal * commissionRate) / 100;
      const netAmount = subtotal - commission;

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        date: order.createdAt,
        status: order.status,
        items,
        subtotal,
        commission,
        netAmount,
        commissionRate,
      };
    });

    return {
      transactions,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getBankAccount(vendorId: string) {
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return {
      bankName: vendor.bankName || null,
      accountHolder: vendor.accountHolder || null,
      accountNumber: vendor.accountNumber ? this.maskAccountNumber(vendor.accountNumber) : null,
      routingNumber: vendor.routingNumber || null,
    };
  }

  async updateBankAccount(vendorId: string, bankData: any) {
    const vendor = await this.vendorRepository.findOne({
      where: { id: vendorId },
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    await this.vendorRepository.update(vendorId, {
      bankName: bankData.bankName,
      accountHolder: bankData.accountHolder,
      accountNumber: bankData.accountNumber,
      routingNumber: bankData.routingNumber,
    });

    return {
      message: 'Bank account updated successfully',
      bankAccount: {
        bankName: bankData.bankName,
        accountHolder: bankData.accountHolder,
        accountNumber: this.maskAccountNumber(bankData.accountNumber),
        routingNumber: bankData.routingNumber,
      },
    };
  }

  private maskAccountNumber(accountNumber: string): string {
    if (!accountNumber || accountNumber.length < 4) {
      return '****';
    }
    const lastFour = accountNumber.slice(-4);
    return `****${lastFour}`;
  }

  // Global Commission Management Methods (Admin only)
  async getGlobalCommissionStats(query: any) {
    const { startDate, endDate } = query;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .leftJoin('orderItem.vendor', 'vendor')
      .where('order.paymentStatus = :status', { status: PaymentStatus.PAID });

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const orderItems = await queryBuilder
      .leftJoinAndSelect('orderItem.vendor', 'vendorData')
      .getMany();

    let totalEarnings = 0;
    let totalCommission = 0;
    const vendorRates: number[] = [];
    const uniqueVendors = new Set();
    const uniqueOrders = new Set();

    orderItems.forEach(item => {
      uniqueOrders.add(item.order.id);
      uniqueVendors.add(item.vendorId);

      const itemTotal = parseFloat(item.unitPrice.toString()) * item.quantity;
      const commissionRate = item.vendor?.commissionRate || 10;
      const commission = (itemTotal * commissionRate) / 100;

      totalEarnings += itemTotal;
      totalCommission += commission;
      vendorRates.push(commissionRate);
    });

    const averageCommissionRate = vendorRates.length > 0
      ? vendorRates.reduce((a, b) => a + b, 0) / vendorRates.length
      : 0;

    const totalVendorPayouts = totalEarnings - totalCommission;

    return {
      totalEarnings,
      totalCommission,
      totalVendorPayouts,
      totalOrders: uniqueOrders.size,
      averageCommissionRate,
      activeVendors: uniqueVendors.size,
    };
  }

  async getGlobalCommissionRecords(query: any) {
    const { page = 1, limit = 10, search, status, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoinAndSelect('orderItem.order', 'order')
      .leftJoinAndSelect('orderItem.vendor', 'vendor')
      .leftJoinAndSelect('order.customer', 'customer')
      .where('order.paymentStatus = :status', { status: PaymentStatus.PAID });

    if (search) {
      queryBuilder.andWhere(
        '(vendor.name LIKE :search OR order.orderNumber LIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (status && status !== 'all') {
      queryBuilder.andWhere('order.status = :orderStatus', { orderStatus: status });
    }

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const [orderItems, total] = await queryBuilder
      .orderBy('order.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Group by order
    const ordersMap = new Map();
    orderItems.forEach(item => {
      const orderId = item.order.id;
      if (!ordersMap.has(orderId)) {
        ordersMap.set(orderId, {
          order: item.order,
          vendor: item.vendor,
          subtotal: 0,
          commissionRate: item.vendor?.commissionRate || 10,
        });
      }

      const orderData = ordersMap.get(orderId);
      const itemTotal = parseFloat(item.unitPrice.toString()) * item.quantity;
      orderData.subtotal += itemTotal;
    });

    // Format records
    const records = Array.from(ordersMap.values()).map(({ order, vendor, subtotal, commissionRate }) => {
      const commission = (subtotal * commissionRate) / 100;
      const vendorPayout = subtotal - commission;

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        vendorId: vendor.id,
        vendorName: vendor.name,
        date: order.createdAt,
        status: order.status,
        orderTotal: subtotal,
        commissionAmount: commission,
        vendorPayout,
        commissionRate,
      };
    });

    return {
      records,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getCommissionBreakdownByVendor(query: any) {
    const { startDate, endDate } = query;

    const queryBuilder = this.orderItemRepository
      .createQueryBuilder('orderItem')
      .leftJoin('orderItem.order', 'order')
      .leftJoin('orderItem.vendor', 'vendor')
      .where('order.paymentStatus = :status', { status: PaymentStatus.PAID });

    if (startDate) {
      queryBuilder.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere('order.createdAt <= :endDate', { endDate });
    }

    const orderItems = await queryBuilder
      .leftJoinAndSelect('orderItem.vendor', 'vendorData')
      .getMany();

    // Group by vendor
    const vendorsMap = new Map();
    orderItems.forEach(item => {
      const vendorId = item.vendorId;
      if (!vendorsMap.has(vendorId)) {
        vendorsMap.set(vendorId, {
          vendor: item.vendor,
          totalSales: 0,
          orderCount: new Set(),
          commissionRate: item.vendor?.commissionRate || 10,
        });
      }

      const vendorData = vendorsMap.get(vendorId);
      const itemTotal = parseFloat(item.unitPrice.toString()) * item.quantity;
      vendorData.totalSales += itemTotal;
      vendorData.orderCount.add(item.order.id);
    });

    // Format breakdown
    const breakdown = Array.from(vendorsMap.values()).map(({ vendor, totalSales, orderCount, commissionRate }) => {
      const commissionCollected = (totalSales * commissionRate) / 100;
      const vendorPayout = totalSales - commissionCollected;

      return {
        vendorId: vendor.id,
        vendorName: vendor.name,
        orderCount: orderCount.size,
        totalSales,
        commissionCollected,
        vendorPayout,
        commissionRate,
      };
    });

    // Sort by commission collected (descending)
    breakdown.sort((a, b) => b.commissionCollected - a.commissionCollected);

    return {
      breakdown,
      summary: {
        totalVendors: breakdown.length,
        totalSales: breakdown.reduce((sum, v) => sum + v.totalSales, 0),
        totalCommission: breakdown.reduce((sum, v) => sum + v.commissionCollected, 0),
        totalPayouts: breakdown.reduce((sum, v) => sum + v.vendorPayout, 0),
      },
    };
  }
}
