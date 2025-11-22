import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review, ReviewStatus } from '../entities/review.entity';
import { ReviewMedia } from '../entities/review-media.entity';
import { ReviewResponse } from '../entities/review-response.entity';
import { ReviewVote } from '../entities/review-vote.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { Order, OrderStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(ReviewMedia)
    private reviewMediaRepository: Repository<ReviewMedia>,
    @InjectRepository(ReviewResponse)
    private reviewResponseRepository: Repository<ReviewResponse>,
    @InjectRepository(ReviewVote)
    private reviewVoteRepository: Repository<ReviewVote>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
  ) {}

  // Check if user can review a product (authenticated user)
  async canUserReviewProduct(userId: string, productId: string) {
    // Check if user already reviewed this product
    const existingReview = await this.reviewRepository.findOne({
      where: { userId, productId },
    });

    if (existingReview) {
      return {
        canReview: false,
        reason: 'You have already reviewed this product',
        existingReview,
      };
    }

    // Find orders with this product that are delivered
    const eligibleOrderItems = await this.orderItemRepository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.order', 'order')
      .leftJoinAndSelect('item.sku', 'sku')
      .leftJoinAndSelect('sku.product', 'product')
      .where('sku.productId = :productId', { productId })
      .andWhere('order.customerId = :userId', { userId })
      .andWhere('order.status IN (:...statuses)', {
        statuses: [OrderStatus.DELIVERED, OrderStatus.FULFILLED],
      })
      .orderBy('order.createdAt', 'DESC')
      .getMany();

    if (eligibleOrderItems.length === 0) {
      return {
        canReview: false,
        reason: 'You can only review products you have purchased and received',
      };
    }

    return {
      canReview: true,
      eligibleOrders: eligibleOrderItems.map(item => ({
        orderId: item.order.id,
        orderItemId: item.id,
        orderNumber: item.order.orderNumber,
        orderDate: item.order.createdAt,
        deliveredDate: item.order.updatedAt,
      })),
    };
  }

  // Check if guest can review a product (using email/phone + order number)
  async canGuestReviewProduct(
    email: string,
    orderNumber: string,
    productId: string,
    phone?: string
  ) {
    // Check if guest already reviewed this product
    const existingReview = await this.reviewRepository.findOne({
      where: { 
        customerEmail: email, 
        productId 
      },
    });

    if (existingReview) {
      return {
        canReview: false,
        reason: 'You have already reviewed this product',
        existingReview,
      };
    }

    // Find the order by email and order number
    const order = await this.orderRepository.findOne({
      where: { 
        orderNumber: orderNumber.toUpperCase(),
        email: email.toLowerCase()
      },
      relations: ['items', 'items.sku', 'items.sku.product'],
    });

    if (!order) {
      return {
        canReview: false,
        reason: 'Order not found or email does not match',
      };
    }

    // Check if order is delivered
    if (![OrderStatus.DELIVERED, OrderStatus.FULFILLED].includes(order.status as OrderStatus)) {
      return {
        canReview: false,
        reason: 'You can only review products after your order is delivered',
      };
    }

    // Check if this order contains the product
    const orderItem = order.items.find(
      item => item.sku?.productId === productId || item.sku?.product?.id === productId
    );

    if (!orderItem) {
      return {
        canReview: false,
        reason: 'This product was not in your order',
      };
    }

    return {
      canReview: true,
      orderId: order.id,
      orderItemId: orderItem.id,
      orderNumber: order.orderNumber,
      orderDate: order.createdAt,
      deliveredDate: order.updatedAt,
    };
  }

  // Create a review (supports both authenticated and guest users)
  async createReview(data: {
    productId: string;
    // For authenticated users
    userId?: string;
    // For guest users
    customerEmail?: string;
    customerPhone?: string;
    orderNumber?: string;
    // Common fields
    orderId?: string;
    orderItemId?: string;
    rating: number;
    title?: string;
    body?: string;
    mediaUrls?: string[];
  }) {
    // Validate product exists
    const product = await this.productRepository.findOne({
      where: { id: data.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Determine if this is an authenticated or guest review
    let userId = data.userId;
    let customerEmail = data.customerEmail;
    let customerPhone = data.customerPhone;
    let orderId = data.orderId;
    let orderItemId = data.orderItemId;
    let isVerifiedPurchase = false;

    if (userId) {
      // Authenticated user - verify purchase
      const eligibility = await this.canUserReviewProduct(userId, data.productId);
      
      if (!eligibility.canReview) {
        throw new BadRequestException(eligibility.reason);
      }

      orderId = eligibility.eligibleOrders?.[0]?.orderId;
      orderItemId = eligibility.eligibleOrders?.[0]?.orderItemId;
      isVerifiedPurchase = true;
    } else if (customerEmail && data.orderNumber) {
      // Guest user - verify purchase by email + order number
      const eligibility = await this.canGuestReviewProduct(
        customerEmail,
        data.orderNumber,
        data.productId,
        customerPhone
      );

      if (!eligibility.canReview) {
        throw new BadRequestException(eligibility.reason);
      }

      orderId = eligibility.orderId;
      orderItemId = eligibility.orderItemId;
      isVerifiedPurchase = true;
    } else {
      throw new BadRequestException(
        'Either userId or (customerEmail + orderNumber) must be provided'
      );
    }

    // Validate rating
    if (data.rating < 1 || data.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    // Validate body length if provided
    if (data.body && (data.body.length < 20 || data.body.length > 2000)) {
      throw new BadRequestException('Review body must be between 20 and 2000 characters');
    }

    // Calculate days after delivery
    let daysAfterDelivery = null;
    if (orderId) {
      const order = await this.orderRepository.findOne({
        where: { id: orderId },
      });

      if (order) {
        const deliveryDate = order.updatedAt;
        const now = new Date();
        daysAfterDelivery = Math.floor((now.getTime() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24));
      }
    }

    // Calculate initial quality score
    const qualityScore = this.calculateQualityScore({
      hasTitle: !!data.title,
      bodyLength: data.body?.length || 0,
      hasMedia: data.mediaUrls && data.mediaUrls.length > 0,
      isVerifiedPurchase,
    });

    // Create review
    // Auto-approve verified purchases in development
    const shouldAutoApprove = isVerifiedPurchase && process.env.NODE_ENV !== 'production';
    
    const review = this.reviewRepository.create({
      userId,
      customerEmail,
      customerPhone,
      productId: data.productId,
      orderId,
      orderItemId,
      rating: data.rating,
      title: data.title,
      body: data.body,
      isVerifiedPurchase,
      daysAfterDelivery,
      qualityScore,
      status: shouldAutoApprove ? ReviewStatus.APPROVED : ReviewStatus.PENDING,
      isApproved: shouldAutoApprove,
    });

    const savedReview = await this.reviewRepository.save(review);

    // Add media if provided
    if (data.mediaUrls && data.mediaUrls.length > 0) {
      const mediaPromises = data.mediaUrls.map((url, index) =>
        this.reviewMediaRepository.save({
          reviewId: savedReview.id,
          type: 'image',
          fileUrl: url,
          thumbnailUrl: url,
          order: index,
        })
      );
      await Promise.all(mediaPromises);
    }

    return this.getReviewById(savedReview.id);
  }

  // Get review by ID
  async getReviewById(id: string) {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user', 'product', 'media', 'response', 'response.review'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  // Get reviews for a product
  async getProductReviews(productId: string, query: any) {
    const {
      page = 1,
      limit = 10,
      sortBy = 'recent',
      rating,
      verifiedOnly = false,
      withPhotos = false,
    } = query;

    const skip = (page - 1) * limit;

    const queryBuilder = this.reviewRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .leftJoinAndSelect('review.media', 'media')
      .leftJoinAndSelect('review.response', 'response')
      .where('review.productId = :productId', { productId })
      .andWhere('review.status = :status', { status: ReviewStatus.APPROVED });

    // Filters
    if (rating) {
      queryBuilder.andWhere('review.rating = :rating', { rating: parseInt(rating) });
    }

    if (verifiedOnly === 'true' || verifiedOnly === true) {
      queryBuilder.andWhere('review.isVerifiedPurchase = :verified', { verified: true });
    }

    if (withPhotos === 'true' || withPhotos === true) {
      queryBuilder.andWhere('EXISTS (SELECT 1 FROM review_media WHERE review_media.review_id = review.id)');
    }

    // Sorting
    switch (sortBy) {
      case 'recent':
        queryBuilder.orderBy('review.createdAt', 'DESC');
        break;
      case 'highest':
        queryBuilder.orderBy('review.rating', 'DESC');
        break;
      case 'lowest':
        queryBuilder.orderBy('review.rating', 'ASC');
        break;
      case 'helpful':
        queryBuilder.orderBy('review.helpfulCount', 'DESC');
        break;
      default:
        queryBuilder.orderBy('review.createdAt', 'DESC');
    }

    // Featured reviews first
    queryBuilder.addOrderBy('review.isFeatured', 'DESC');

    const [reviews, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  // Get review statistics for a product
  async getProductReviewStats(productId: string) {
    const reviews = await this.reviewRepository.find({
      where: { productId, status: ReviewStatus.APPROVED },
    });

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

    const ratingDistribution = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    };

    const verifiedPurchaseCount = reviews.filter(r => r.isVerifiedPurchase).length;
    const withPhotosCount = await this.reviewRepository
      .createQueryBuilder('review')
      .where('review.productId = :productId', { productId })
      .andWhere('review.status = :status', { status: ReviewStatus.APPROVED })
      .andWhere('EXISTS (SELECT 1 FROM review_media WHERE review_media.review_id = review.id)')
      .getCount();

    return {
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10,
      ratingDistribution,
      verifiedPurchaseCount,
      withPhotosCount,
    };
  }

  // Update review
  async updateReview(userId: string, reviewId: string, data: {
    rating?: number;
    title?: string;
    body?: string;
  }) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('You can only edit your own reviews');
    }

    // Check if within edit window (7 days)
    const daysSinceCreation = Math.floor(
      (new Date().getTime() - review.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceCreation > 7) {
      throw new BadRequestException('Reviews can only be edited within 7 days of creation');
    }

    // Validate rating if provided
    if (data.rating && (data.rating < 1 || data.rating > 5)) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    // Validate body length if provided
    if (data.body && (data.body.length < 20 || data.body.length > 2000)) {
      throw new BadRequestException('Review body must be between 20 and 2000 characters');
    }

    // Update review
    await this.reviewRepository.update(reviewId, {
      ...data,
      editedAt: new Date(),
      editCount: review.editCount + 1,
    });

    return this.getReviewById(reviewId);
  }

  // Delete review
  async deleteReview(userId: string, reviewId: string) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.reviewRepository.delete(reviewId);

    return { message: 'Review deleted successfully' };
  }

  // Vote on review (helpful/not helpful)
  async voteOnReview(userId: string, reviewId: string, vote: 'helpful' | 'not_helpful') {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Check if user already voted
    const existingVote = await this.reviewVoteRepository.findOne({
      where: { reviewId, userId },
    });

    if (existingVote) {
      // Update existing vote
      if (existingVote.vote !== vote) {
        // Remove old vote count
        if (existingVote.vote === 'helpful') {
          review.helpfulCount = Math.max(0, review.helpfulCount - 1);
        } else {
          review.notHelpfulCount = Math.max(0, review.notHelpfulCount - 1);
        }

        // Add new vote count
        if (vote === 'helpful') {
          review.helpfulCount++;
        } else {
          review.notHelpfulCount++;
        }

        existingVote.vote = vote;
        await this.reviewVoteRepository.save(existingVote);
        await this.reviewRepository.save(review);
      }
    } else {
      // Create new vote
      await this.reviewVoteRepository.save({
        reviewId,
        userId,
        vote,
      });

      // Update counts
      if (vote === 'helpful') {
        review.helpfulCount++;
      } else {
        review.notHelpfulCount++;
      }

      await this.reviewRepository.save(review);
    }

    return { message: 'Vote recorded successfully', helpful: review.helpfulCount, notHelpful: review.notHelpfulCount };
  }

  // Add vendor response
  async addVendorResponse(vendorId: string, reviewId: string, response: string, responderName: string) {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
      relations: ['product'],
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Verify vendor owns the product
    if (review.product.vendorId !== vendorId) {
      throw new ForbiddenException('You can only respond to reviews on your own products');
    }

    // Check if response already exists
    const existingResponse = await this.reviewResponseRepository.findOne({
      where: { reviewId },
    });

    if (existingResponse) {
      // Update existing response
      existingResponse.response = response;
      existingResponse.responderName = responderName;
      await this.reviewResponseRepository.save(existingResponse);
      return existingResponse;
    }

    // Create new response
    const newResponse = this.reviewResponseRepository.create({
      reviewId,
      vendorId,
      response,
      responderName,
    });

    return this.reviewResponseRepository.save(newResponse);
  }

  // Calculate quality score for a review
  private calculateQualityScore(params: {
    hasTitle: boolean;
    bodyLength: number;
    hasMedia: boolean;
    isVerifiedPurchase: boolean;
  }): number {
    let score = 0.5; // Base score

    if (params.hasTitle) score += 0.1;
    if (params.bodyLength >= 100) score += 0.15;
    else if (params.bodyLength >= 50) score += 0.1;
    if (params.hasMedia) score += 0.15;
    if (params.isVerifiedPurchase) score += 0.1;

    return Math.min(1.0, Math.round(score * 100) / 100);
  }

  // Get user's reviews
  async getUserReviews(userId: string, query: any) {
    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const [reviews, total] = await this.reviewRepository.findAndCount({
      where: { userId },
      relations: ['product', 'product.vendor', 'media', 'response'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      reviews,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}

