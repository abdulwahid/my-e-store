import { AppDataSource } from '../data-source';
import { seedUsers } from './user.seed';
import { seedCategories } from './category.seed';
import { seedVendors } from './vendor.seed';
import { seedProducts } from './product.seed';

async function runSeed() {
  console.log('🌱 Starting database seeding...');

  try {
    await AppDataSource.initialize();
    console.log('✅ Database connection initialized');

    // Run seeds in order
    await seedUsers();
    await seedCategories();
    await seedVendors();
    await seedProducts();

    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('Test accounts:');
    console.log('Super Admin: admin@example.com / Admin@123');
    console.log('Vendor Owner: vendor@example.com / Vendor@123');
    console.log('Customer: customer@example.com / Customer@123');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed();
