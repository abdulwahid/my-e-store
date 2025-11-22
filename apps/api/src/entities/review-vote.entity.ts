import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Review } from './review.entity';
import { User } from './user.entity';

@Entity('review_votes')
@Index(['reviewId', 'userId'], { unique: true })
export class ReviewVote {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'review_id' })
  reviewId: string;

  @ManyToOne(() => Review, (review) => review.votes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Review;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: ['helpful', 'not_helpful'] })
  vote: 'helpful' | 'not_helpful';

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

