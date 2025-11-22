import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VendorsService } from './vendors.service';
import { VendorsController } from './vendors.controller';
import { Vendor } from '../entities/vendor.entity';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { SKU } from '../entities/sku.entity';
import { Inventory } from '../entities/inventory.entity';
import { OrderItem } from '../entities/order-item.entity';
import { Order } from '../entities/order.entity';
import { Media } from '../entities/media.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vendor, User, Product, SKU, Inventory, OrderItem, Order, Media])],
  controllers: [VendorsController],
  providers: [VendorsService],
  exports: [VendorsService],
})
export class VendorsModule {}