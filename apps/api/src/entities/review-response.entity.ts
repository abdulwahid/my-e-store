import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Review } from './review.entity';

@Entity('review_responses')
export class ReviewResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'review_id' })
  reviewId: string;

  @OneToOne(() => Review, (review) => review.response)
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'vendor_id' })
  vendorId: string;

  @Column({ type: 'text' })
  response: string;

  @Column({ name: 'responder_name' })
  responderName: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

