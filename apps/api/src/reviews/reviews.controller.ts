import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, UseGuards } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createSuccessResponse } from '../common/utils/api-response.util';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // Check if user can review a product (authenticated users)
  @Get('can-review/:productId')
  @UseGuards(JwtAuthGuard)
  async canReview(@Request() req, @Param('productId') productId: string) {
    const result = await this.reviewsService.canUserReviewProduct(req.user.id, productId);
    return createSuccessResponse(result);
  }

  // Check if guest can review a product (using email + order number)
  @Get('can-review-guest/:productId')
  async canGuestReview(
    @Param('productId') productId: string,
    @Query('email') email: string,
    @Query('orderNumber') orderNumber: string,
    @Query('phone') phone?: string
  ) {
    const result = await this.reviewsService.canGuestReviewProduct(
      email,
      orderNumber,
      productId,
      phone
    );
    return createSuccessResponse(result);
  }

  // Create a review (supports both authenticated and guest users)
  @Post()
  async createReview(@Request() req, @Body() data: any) {
    // Check if user is authenticated
    const userId = req.user?.id;
    
    // Prepare review data
    const reviewData = {
      ...data,
      userId: userId, // undefined for guests
    };

    const review = await this.reviewsService.createReview(reviewData);
    return createSuccessResponse(review, 'Review submitted successfully');
  }

  // Get reviews for a product
  @Get('product/:productId')
  async getProductReviews(@Param('productId') productId: string, @Query() query: any) {
    const result = await this.reviewsService.getProductReviews(productId, query);
    return createSuccessResponse(result);
  }

  // Get review statistics for a product
  @Get('product/:productId/stats')
  async getProductReviewStats(@Param('productId') productId: string) {
    const stats = await this.reviewsService.getProductReviewStats(productId);
    return createSuccessResponse(stats);
  }

  // Get user's reviews
  @Get('user/my-reviews')
  @UseGuards(JwtAuthGuard)
  async getMyReviews(@Request() req, @Query() query: any) {
    const result = await this.reviewsService.getUserReviews(req.user.id, query);
    return createSuccessResponse(result);
  }

  // Get a specific review
  @Get(':id')
  async getReview(@Param('id') id: string) {
    const review = await this.reviewsService.getReviewById(id);
    return createSuccessResponse(review);
  }

  // Update a review
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateReview(@Request() req, @Param('id') id: string, @Body() data: any) {
    const review = await this.reviewsService.updateReview(req.user.id, id, data);
    return createSuccessResponse(review, 'Review updated successfully');
  }

  // Delete a review
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteReview(@Request() req, @Param('id') id: string) {
    const result = await this.reviewsService.deleteReview(req.user.id, id);
    return createSuccessResponse(result);
  }

  // Vote on a review (helpful/not helpful)
  @Post(':id/vote')
  @UseGuards(JwtAuthGuard)
  async voteOnReview(
    @Request() req,
    @Param('id') id: string,
    @Body() data: { vote: 'helpful' | 'not_helpful' }
  ) {
    const result = await this.reviewsService.voteOnReview(req.user.id, id, data.vote);
    return createSuccessResponse(result);
  }

  // Add vendor response to a review
  @Post(':id/response')
  @UseGuards(JwtAuthGuard)
  async addVendorResponse(
    @Request() req,
    @Param('id') id: string,
    @Body() data: { response: string; responderName: string }
  ) {
    const vendorId = req.user.vendorId;
    if (!vendorId) {
      throw new Error('Only vendors can respond to reviews');
    }

    const response = await this.reviewsService.addVendorResponse(
      vendorId,
      id,
      data.response,
      data.responderName
    );
    return createSuccessResponse(response, 'Response added successfully');
  }
}

