import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Product } from './product.entity';
import { User } from './user.entity';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { ReviewMedia } from './review-media.entity';
import { ReviewResponse } from './review-response.entity';
import { ReviewVote } from './review-vote.entity';

export enum ReviewStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  FLAGGED = 'FLAGGED',
  SPAM = 'SPAM',
}

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.reviews)
  @JoinColumn({ name: 'product_id' })
  product: Product;

  // User ID is now optional for guest reviews
  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @ManyToOne(() => User, (user) => user.reviews, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Guest customer identification
  @Column({ name: 'customer_email', nullable: true })
  @Index()
  customerEmail: string;

  @Column({ name: 'customer_phone', nullable: true })
  customerPhone: string;

  // Purchase Verification
  @Column({ name: 'order_id', nullable: true })
  orderId: string;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'order_item_id', nullable: true })
  orderItemId: string;

  @ManyToOne(() => OrderItem)
  @JoinColumn({ name: 'order_item_id' })
  orderItem: OrderItem;

  @Column({ name: 'is_verified_purchase', default: false })
  isVerifiedPurchase: boolean;

  @Column({ name: 'days_after_delivery', nullable: true })
  daysAfterDelivery: number;

  // Review Content
  @Column({ type: 'int' })
  rating: number;

  @Column({ nullable: true })
  title: string;

  @Column({ type: 'text', nullable: true })
  body: string;

  // Status and Moderation
  @Column({
    type: 'enum',
    enum: ReviewStatus,
    default: ReviewStatus.PENDING,
  })
  status: ReviewStatus;

  @Column({ name: 'is_approved', default: false })
  isApproved: boolean;

  @Column({ name: 'moderation_notes', type: 'text', nullable: true })
  moderationNotes: string;

  @Column({ name: 'moderated_by', nullable: true })
  moderatedBy: string;

  @Column({ name: 'moderated_at', nullable: true })
  moderatedAt: Date;

  // Quality and Engagement
  @Column({ name: 'helpful_count', default: 0 })
  helpfulCount: number;

  @Column({ name: 'not_helpful_count', default: 0 })
  notHelpfulCount: number;

  @Column({ name: 'flag_count', default: 0 })
  flagCount: number;

  @Column({ name: 'quality_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  qualityScore: number;

  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  // Edit Tracking
  @Column({ name: 'edited_at', nullable: true })
  editedAt: Date;

  @Column({ name: 'edit_count', default: 0 })
  editCount: number;

  // Relations
  @OneToMany(() => ReviewMedia, (media) => media.review)
  media: ReviewMedia[];

  @OneToOne(() => ReviewResponse, (response) => response.review, { nullable: true })
  response?: ReviewResponse;

  @OneToMany(() => ReviewVote, (vote) => vote.review)
  votes: ReviewVote[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
