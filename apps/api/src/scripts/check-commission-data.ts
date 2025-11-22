import { AppDataSource } from '../database/data-source';
import { Vendor } from '../entities/vendor.entity';
import { Order, PaymentStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';

async function checkCommissionData() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected\n');

    // Check vendors
    const vendorCount = await AppDataSource.getRepository(Vendor).count();
    console.log(`📦 Vendors: ${vendorCount}`);

    // Check orders
    const orderCount = await AppDataSource.getRepository(Order).count();
    console.log(`🛍️  Total Orders: ${orderCount}`);

    // Check paid orders
    const paidOrderCount = await AppDataSource.getRepository(Order).count({
      where: { paymentStatus: PaymentStatus.PAID }
    });
    console.log(`💳 Paid Orders: ${paidOrderCount}`);

    // Check recent paid orders (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentPaidOrders = await AppDataSource.getRepository(Order)
      .createQueryBuilder('order')
      .where('order.paymentStatus = :status', { status: PaymentStatus.PAID })
      .andWhere('order.createdAt >= :date', { date: thirtyDaysAgo })
      .getCount();
    
    console.log(`📅 Paid Orders (Last 30 Days): ${recentPaidOrders}`);

    // Check order items with vendor info
    const orderItems = await AppDataSource.getRepository(OrderItem)
      .createQueryBuilder('item')
      .leftJoin('item.order', 'order')
      .where('order.paymentStatus = :status', { status: PaymentStatus.PAID })
      .andWhere('order.createdAt >= :date', { date: thirtyDaysAgo })
      .getCount();
    
    console.log(`📋 Paid Order Items (Last 30 Days): ${orderItems}\n`);

    if (paidOrderCount === 0) {
      console.log('⚠️  No paid orders found!');
      console.log('\n💡 Solutions:');
      console.log('1. Place some orders from the storefront');
      console.log('2. Mark existing orders as PAID from admin panel');
      console.log('3. Run: npm run create-test-orders (if script exists)');
      console.log('4. Or use this script to mark orders as paid:\n');
      console.log('   npm run ts-node src/scripts/mark-orders-paid.ts');
    } else if (recentPaidOrders === 0) {
      console.log('⚠️  Paid orders exist but are older than 30 days!');
      console.log('\n💡 Solutions:');
      console.log('1. Change period filter to "Last Year" on the frontend');
      console.log('2. Create new test orders');
      console.log('3. Update existing order dates');
    } else {
      console.log('✅ Commission data should be visible!');
      console.log('\n💡 If still not showing:');
      console.log('1. Check browser console for API errors');
      console.log('2. Verify vendor has products linked');
      console.log('3. Refresh the commission page');
    }

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkCommissionData();

