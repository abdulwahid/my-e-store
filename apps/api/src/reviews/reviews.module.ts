import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { Review } from '../entities/review.entity';
import { ReviewMedia } from '../entities/review-media.entity';
import { ReviewResponse } from '../entities/review-response.entity';
import { ReviewVote } from '../entities/review-vote.entity';
import { Product } from '../entities/product.entity';
import { User } from '../entities/user.entity';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Review,
      ReviewMedia,
      ReviewResponse,
      ReviewVote,
      Product,
      User,
      Order,
      OrderItem,
    ]),
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
