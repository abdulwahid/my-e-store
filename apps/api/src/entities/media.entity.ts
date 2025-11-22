import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Vendor } from './vendor.entity';
import { Product } from './product.entity';

@Entity('media')
export class Media {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'vendor_id' })
  vendorId: string;

  @ManyToOne(() => Vendor, (vendor) => vendor.media)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Vendor;

  @Column()
  url: string;

  @Column()
  filename: string;

  @Column()
  mime: string;

  @Column()
  size: number;

  @Column({ name: 'product_id', nullable: true })
  productId: string;

  @ManyToOne(() => Product, (product) => product.media, { nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
