import { AppDataSource } from '../database/data-source';
import { Order, PaymentStatus } from '../entities/order.entity';

async function markOrdersAsPaid() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected\n');

    const orderRepository = AppDataSource.getRepository(Order);

    // Get all UNPAID orders
    const unpaidOrders = await orderRepository.find({
      where: { paymentStatus: PaymentStatus.UNPAID }
    });

    if (unpaidOrders.length === 0) {
      console.log('✅ No unpaid orders found. All orders are already paid!');
      await AppDataSource.destroy();
      return;
    }

    console.log(`Found ${unpaidOrders.length} unpaid orders. Marking as PAID...\n`);

    // Mark all as PAID
    for (const order of unpaidOrders) {
      await orderRepository.update(order.id, {
        paymentStatus: PaymentStatus.PAID
      });
      console.log(`✅ Marked order ${order.orderNumber} as PAID (PKR ${order.total})`);
    }

    console.log(`\n🎉 Successfully marked ${unpaidOrders.length} orders as PAID!`);
    console.log('\n💡 Now refresh your commission page: http://localhost:3000/admin/commission');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

markOrdersAsPaid();

