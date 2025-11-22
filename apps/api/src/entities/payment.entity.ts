import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => Order, (order) => order.payments)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column()
  provider: string;

  @Column()
  status: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ default: 'PKR' })
  currency: string;

  @Column({ type: 'json', nullable: true })
  raw: Record<string, any>;

  // Payment proof/screenshot fields
  @Column({ nullable: true })
  screenshot: string; // Path to uploaded screenshot

  @Column({ name: 'reference_number', nullable: true })
  referenceNumber: string; // Transaction reference from customer

  @Column({ nullable: true })
  method: string; // bank_transfer, jazzcash, easypaisa, etc.

  @Column({ type: 'text', nullable: true })
  notes: string; // Customer notes

  @Column({ name: 'verified_by', nullable: true })
  verifiedBy: string; // Admin ID who verified

  @Column({ name: 'verified_at', nullable: true })
  verifiedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
