import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { SKU } from './sku.entity';

@Entity('inventory')
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'sku_id', unique: true })
  skuId: string;

  @OneToOne(() => SKU, (sku) => sku.inventory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sku_id' })
  sku: SKU;

  @Column({ default: 0 })
  quantity: number;

  @Column({ name: 'low_stock_threshold', nullable: true })
  lowStockThreshold: number;

  @Column({ default: true })
  managed: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
