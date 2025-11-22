import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Cart } from './cart.entity';
import { SKU } from './sku.entity';

@Entity('cart_items')
@Index(['cartId', 'skuId'], { unique: true })
export class CartItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'cart_id' })
  cartId: string;

  @ManyToOne(() => Cart, (cart) => cart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cart_id' })
  cart: Cart;

  @Column({ name: 'sku_id' })
  skuId: string;

  @ManyToOne(() => SKU, (sku) => sku.cartItems)
  @JoinColumn({ name: 'sku_id' })
  sku: SKU;

  @Column({ default: 1 })
  quantity: number;

  @Column({ name: 'unit_price_snapshot', type: 'decimal', precision: 10, scale: 2 })
  unitPriceSnapshot: number;

  @Column({ name: 'vendor_id' })
  vendorId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
