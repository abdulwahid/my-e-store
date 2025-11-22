import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Vendor } from './vendor.entity';
import { CustomerProfile } from './customer-profile.entity';
import { Address } from './address.entity';
import { Cart } from './cart.entity';
import { Order } from './order.entity';
import { Review } from './review.entity';
import { AuditLog } from './audit-log.entity';

export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  VENDOR_OWNER = 'VENDOR_OWNER',
  CUSTOMER = 'CUSTOMER',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column({ nullable: true })
  name: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.CUSTOMER,
  })
  role: Role;

  @Column({ name: 'vendor_id', nullable: true })
  vendorId: string;

  @ManyToOne(() => Vendor, (vendor) => vendor.staff, { nullable: true })
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @OneToOne(() => Vendor, (vendor) => vendor.owner, { nullable: true })
  ownedVendor: Vendor;

  @OneToOne(() => CustomerProfile, (profile) => profile.user, { nullable: true })
  customerProfile: CustomerProfile;

  @OneToMany(() => Address, (address) => address.user)
  addresses: Address[];

  @OneToMany(() => Cart, (cart) => cart.user)
  carts: Cart[];

  @OneToMany(() => Order, (order) => order.customer)
  orders: Order[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];

  @OneToMany(() => AuditLog, (auditLog) => auditLog.actor)
  auditLogs: AuditLog[];

  // 2FA Fields
  @Column({ name: 'two_factor_enabled', default: false })
  twoFactorEnabled: boolean;

  @Column({ name: 'two_factor_secret', nullable: true })
  twoFactorSecret?: string;

  @Column({ name: 'backup_codes', type: 'json', nullable: true })
  backupCodes?: string[];

  @Column({ name: 'last_backup_codes_generated_at', nullable: true })
  lastBackupCodesGeneratedAt?: Date;

  // Password Reset Fields
  @Column({ name: 'reset_token', nullable: true })
  resetToken?: string;

  @Column({ name: 'reset_token_expires', nullable: true })
  resetTokenExpires?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
