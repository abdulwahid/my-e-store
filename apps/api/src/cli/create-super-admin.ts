#!/usr/bin/env ts-node

import { config } from 'dotenv';
import { AppDataSource } from '../database/data-source';
import { CreateSuperAdminSeed } from '../database/seeds/create-super-admin';

// Load environment variables
config();

async function createSuperAdmin() {
  try {
    console.log('🚀 Initializing database connection...');
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');

    console.log('👤 Creating super admin user...');
    const seed = new CreateSuperAdminSeed();
    await seed.run(AppDataSource);

    console.log('🎯 Super admin setup completed!');
    
    console.log('\n📋 Next Steps:');
    console.log('1. Start your application');
    console.log('2. Navigate to http://localhost:3000/admin/login');
    console.log('3. Login with the credentials shown above');
    console.log('4. Change your password immediately');
    console.log('5. Enable 2FA for enhanced security');
    
  } catch (error) {
    console.error('❌ Error creating super admin:', error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the script
createSuperAdmin();
