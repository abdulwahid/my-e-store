import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product, ProductStatus } from '../entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(vendorId?: string) {
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.vendor', 'vendor')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.skus', 'skus')
      .where('skus.isActive = :isActive', { isActive: true })
      .orderBy('skus.price', 'ASC')
      .addOrderBy('product.createdAt', 'DESC');

    if (vendorId) {
      queryBuilder.andWhere('product.vendorId = :vendorId', { vendorId });
    } else {
      // For public/customer view: only show published AND approved products
      queryBuilder
        .andWhere('product.status = :status', { status: ProductStatus.PUBLISHED })
        .andWhere('product.isApproved = :isApproved', { isApproved: true });
    }

    return queryBuilder.getMany();
  }

  async search(query: {
    q?: string;
    category?: string | string[];
    vendor?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
  }) {
    const { q, category, vendor, minPrice, maxPrice, page = 1, limit = 20 } = query;
    
    // Ensure page and limit are numbers
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.vendor', 'vendor')
      .leftJoinAndSelect('product.category', 'categoryEntity')
      .leftJoinAndSelect('product.skus', 'skus')
      .where('product.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('product.isApproved = :isApproved', { isApproved: true })
      .andWhere('skus.isActive = :isActive', { isActive: true });

    if (q) {
      queryBuilder.andWhere(
        '(product.title LIKE :search OR product.description LIKE :search)',
        { search: `%${q}%` }
      );
    }

    if (category) {
      // Support multiple categories
      if (Array.isArray(category)) {
        queryBuilder.andWhere('categoryEntity.slug IN (:...categories)', { categories: category });
      } else {
        queryBuilder.andWhere('categoryEntity.slug = :category', { category });
      }
    }

    if (vendor) {
      queryBuilder.andWhere('vendor.slug = :vendor', { vendor });
    }

    if (minPrice || maxPrice) {
      if (minPrice) {
        queryBuilder.andWhere('skus.price >= :minPrice', { minPrice });
      }
      if (maxPrice) {
        queryBuilder.andWhere('skus.price <= :maxPrice', { maxPrice });
      }
    }

    const [products, total] = await Promise.all([
      queryBuilder
        .orderBy('product.createdAt', 'DESC')
        .skip(skip)
        .take(limitNum)
        .getMany(),
      queryBuilder.getCount(),
    ]);

    return {
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  async findOne(id: string) {
    const product = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.vendor', 'vendor')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.skus', 'skus')
      .leftJoinAndSelect('product.media', 'media')
      .leftJoinAndSelect('product.reviews', 'reviews')
      .where('product.id = :id', { id })
      .andWhere('product.status = :status', { status: ProductStatus.PUBLISHED })
      .andWhere('skus.isActive = :isActive', { isActive: true })
      .getOne();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Find products by vendor ID (Admin use)
   * Returns all products for a vendor regardless of status
   */
  async findByVendor(vendorId: string, query: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) {
    const { page = 1, limit = 10, search, status } = query;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.vendor', 'vendor')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.skus', 'skus')
      .leftJoinAndSelect('skus.inventory', 'inventory')
      .where('product.vendorId = :vendorId', { vendorId });

    // Search by title or slug
    if (search) {
      queryBuilder.andWhere(
        '(product.title LIKE :search OR product.slug LIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Filter by status
    if (status && status !== 'all') {
      queryBuilder.andWhere('product.status = :status', { status: status.toUpperCase() });
    }

    const [products, total] = await queryBuilder
      .orderBy('product.createdAt', 'DESC')
      .skip(skip)
      .take(limitNum)
      .getManyAndCount();

    return {
      products,
      total,
    };
  }

  // Additional CRUD methods would go here...
}