import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Product } from './product.entity';
import { Media } from './media.entity';
import { Address } from './address.entity';
import { Coupon } from './coupon.entity';
import { OrderItem } from './order-item.entity';

export enum VendorStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
}

@Entity('vendors')
export class Vendor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string;

  @Column({ name: 'cover_url', nullable: true })
  coverUrl: string;

  @Column({
    type: 'enum',
    enum: VendorStatus,
    default: VendorStatus.ACTIVE,
  })
  status: VendorStatus;

  @Column({ name: 'owner_id', unique: true })
  ownerId: string;

  // Business Information
  @Column({ name: 'business_type', nullable: true })
  businessType: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  website: string;

  // Contact Information
  @Column({ name: 'contact_name', nullable: true })
  contactName: string;

  @Column({ name: 'contact_position', nullable: true })
  contactPosition: string;

  @Column({ name: 'contact_email', nullable: true })
  contactEmail: string;

  @Column({ name: 'contact_phone', nullable: true })
  contactPhone: string;

  // Business Address
  @Column({ nullable: true })
  street: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  country: string;

  @Column({ name: 'zip_code', nullable: true })
  zipCode: string;

  // Business Details
  @Column({ name: 'tax_id', nullable: true })
  taxId: string;

  @Column({ name: 'business_license', nullable: true })
  businessLicense: string;

  @Column({ name: 'established_year', nullable: true })
  establishedYear: string;

  @Column({ name: 'employee_count', nullable: true })
  employeeCount: string;

  // Banking Information
  @Column({ name: 'bank_name', nullable: true })
  bankName: string;

  @Column({ name: 'account_holder', nullable: true })
  accountHolder: string;

  @Column({ name: 'account_number', nullable: true })
  accountNumber: string;

  @Column({ name: 'routing_number', nullable: true })
  routingNumber: string;

  // Settings
  @Column({ name: 'commission_rate', type: 'decimal', precision: 5, scale: 2, default: 8.0 })
  commissionRate: number;

  @Column({ name: 'auto_approve', default: false })
  autoApprove: boolean;

  @Column({ name: 'email_notifications', default: true })
  emailNotifications: boolean;

  // Shipping Policies
  @Column({ name: 'free_shipping_threshold', type: 'decimal', precision: 10, scale: 2, nullable: true })
  freeShippingThreshold: number;

  @Column({ name: 'shipping_cost', type: 'decimal', precision: 10, scale: 2, default: 0 })
  shippingCost: number;

  @Column({ name: 'estimated_delivery_days', default: '2-3' })
  estimatedDeliveryDays: string;

  @Column({ name: 'express_delivery_available', default: true })
  expressDeliveryAvailable: boolean;

  @Column({ name: 'tracking_provided', default: true })
  trackingProvided: boolean;

  // Returns & Warranty Policies
  @Column({ name: 'return_policy_days', default: 30 })
  returnPolicyDays: number;

  @Column({ name: 'warranty_period', default: '1 year' })
  warrantyPeriod: string;

  @Column({ name: 'free_return_shipping', default: true })
  freeReturnShipping: boolean;

  @Column({ name: 'restocking_fee_percentage', type: 'decimal', precision: 5, scale: 2, default: 0 })
  restockingFeePercentage: number;

  @Column({ type: 'json', nullable: true })
  returnConditions: string[];

  @Column({ type: 'json', nullable: true })
  warrantyTerms: string[];

  @OneToOne(() => User, (user) => user.ownedVendor)
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => User, (user) => user.vendor)
  staff: User[];

  @OneToMany(() => Product, (product) => product.vendor)
  products: Product[];

  @OneToMany(() => Media, (media) => media.vendor)
  media: Media[];

  @OneToMany(() => Address, (address) => address.vendor)
  addresses: Address[];

  @OneToMany(() => Coupon, (coupon) => coupon.vendor)
  coupons: Coupon[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.vendor)
  orderItems: OrderItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
