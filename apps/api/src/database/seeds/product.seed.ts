import { AppDataSource } from '../data-source';
import { Product, ProductStatus } from '../../entities/product.entity';
import { SKU } from '../../entities/sku.entity';
import { Inventory } from '../../entities/inventory.entity';
import { Vendor } from '../../entities/vendor.entity';
import { Category } from '../../entities/category.entity';
import { Coupon, CouponType } from '../../entities/coupon.entity';

export async function seedProducts() {
  const productRepository = AppDataSource.getRepository(Product);
  const skuRepository = AppDataSource.getRepository(SKU);
  const inventoryRepository = AppDataSource.getRepository(Inventory);
  const vendorRepository = AppDataSource.getRepository(Vendor);
  const categoryRepository = AppDataSource.getRepository(Category);
  const couponRepository = AppDataSource.getRepository(Coupon);

  // Get vendor and categories
  const vendor = await vendorRepository.findOne({ where: { slug: 'tech-store' } });
  const smartphones = await categoryRepository.findOne({ where: { slug: 'smartphones' } });
  const electronics = await categoryRepository.findOne({ where: { slug: 'electronics' } });

  if (!vendor || !smartphones || !electronics) {
    console.log('❌ Required vendor or categories not found');
    return;
  }

  // Create iPhone product
  let iphone = await productRepository.findOne({ 
    where: { vendorId: vendor.id, slug: 'iphone-15-pro' } 
  });
  
  if (!iphone) {
    iphone = productRepository.create({
      vendorId: vendor.id,
      title: 'iPhone 15 Pro',
      slug: 'iphone-15-pro',
      description: 'Latest iPhone with A17 Pro chip',
      categoryId: smartphones.id,
      status: ProductStatus.PUBLISHED,
      brand: 'Apple',
      attributes: {
        color: 'Natural Titanium',
        storage: '256GB',
        network: '5G',
      },
    });
    await productRepository.save(iphone);

    // Create SKU for iPhone
    const iphoneSku = skuRepository.create({
      productId: iphone.id,
      skuCode: 'IPHONE15PRO-256GB-TI',
      price: 450000,
      compareAtPrice: 500000,
      currency: 'PKR',
      taxRate: 0.17,
      weight: 0.187,
      options: {
        color: 'Natural Titanium',
        storage: '256GB',
      },
      barcode: '194253432234',
    });
    await skuRepository.save(iphoneSku);

    // Create inventory for iPhone SKU
    const iphoneInventory = inventoryRepository.create({
      skuId: iphoneSku.id,
      quantity: 50,
      lowStockThreshold: 10,
      managed: true,
    });
    await inventoryRepository.save(iphoneInventory);
  }

  // Create MacBook product
  let macbook = await productRepository.findOne({ 
    where: { vendorId: vendor.id, slug: 'macbook-pro-14' } 
  });
  
  if (!macbook) {
    macbook = productRepository.create({
      vendorId: vendor.id,
      title: 'MacBook Pro 14"',
      slug: 'macbook-pro-14',
      description: 'Professional laptop with M3 chip',
      categoryId: electronics.id,
      status: ProductStatus.PUBLISHED,
      brand: 'Apple',
      attributes: {
        chip: 'M3',
        memory: '16GB',
        storage: '512GB SSD',
      },
    });
    await productRepository.save(macbook);

    // Create SKU for MacBook
    const macbookSku = skuRepository.create({
      productId: macbook.id,
      skuCode: 'MBP14-M3-16GB-512GB',
      price: 650000,
      compareAtPrice: 700000,
      currency: 'PKR',
      taxRate: 0.17,
      weight: 1.6,
      options: {
        chip: 'M3',
        memory: '16GB',
        storage: '512GB SSD',
      },
      barcode: '194253432235',
    });
    await skuRepository.save(macbookSku);

    // Create inventory for MacBook SKU
    const macbookInventory = inventoryRepository.create({
      skuId: macbookSku.id,
      quantity: 25,
      lowStockThreshold: 5,
      managed: true,
    });
    await inventoryRepository.save(macbookInventory);
  }

  // Create sample coupon
  let coupon = await couponRepository.findOne({ where: { code: 'WELCOME10' } });
  if (!coupon) {
    coupon = couponRepository.create({
      vendorId: vendor.id,
      code: 'WELCOME10',
      type: CouponType.PERCENT,
      value: 10,
      usageLimit: 100,
      minSubtotal: 10000,
      isActive: true,
    });
    await couponRepository.save(coupon);
  }

  console.log('✅ Created Products, SKUs, Inventory, and Coupon');
}
