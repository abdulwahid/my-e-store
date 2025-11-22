#!/usr/bin/env ts-node

import { config } from 'dotenv';
import { AppDataSource } from '../database/data-source';
import { User, Role } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

// Load environment variables
config();

async function addTestUser() {
  try {
    console.log('🚀 Connecting to database...');
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    const userRepository = AppDataSource.getRepository(User);
    
    // Test user for vendor creation
    const testEmail = 'test.vendor@bazario.com';
    
    // Check if test user already exists
    const existingUser = await userRepository.findOne({
      where: { email: testEmail },
    });

    if (existingUser) {
      console.log(`✅ Test user ${testEmail} already exists`);
    } else {
      // Create test user
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash('TestUser123!', saltRounds);

      const testUser = userRepository.create({
        email: testEmail,
        passwordHash: hashedPassword,
        name: 'Test Vendor Owner',
        role: Role.CUSTOMER, // Will be updated to VENDOR_OWNER when vendor is created
        vendorId: null,
      });

      await userRepository.save(testUser);
      console.log(`🎉 Test user ${testEmail} created successfully!`);
    }

    console.log('\n📋 Available Test User:');
    const testUser = await userRepository.findOne({
      where: { email: testEmail },
    });

    if (testUser) {
      console.log(`📧 Email: ${testUser.email}`);
      console.log(`🔑 Password: TestUser123!`);
      console.log(`👤 Name: ${testUser.name}`);
      console.log(`🏷️  Role: ${testUser.role}`);
      console.log(`🏪 Vendor ID: ${testUser.vendorId || 'None'}`);
      console.log('---');
      console.log('💡 Use this email when creating a vendor in the admin panel');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

addTestUser();
