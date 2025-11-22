#!/usr/bin/env ts-node

import { config } from 'dotenv';
import { AppDataSource } from '../database/data-source';
import { User, Role } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

// Load environment variables
config();

async function addAdminUser() {
  try {
    console.log('🚀 Connecting to database...');
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    const userRepository = AppDataSource.getRepository(User);
    
    // Check if admin@bazario.com already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@bazario.com' },
    });

    if (existingAdmin) {
      console.log('✅ Admin user admin@bazario.com already exists');
    } else {
      // Create admin@bazario.com
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash('SuperAdmin123!', saltRounds);

      const adminUser = userRepository.create({
        email: 'admin@bazario.com',
        passwordHash: hashedPassword,
        name: 'Super Administrator',
        role: Role.SUPER_ADMIN,
        vendorId: null,
      });

      await userRepository.save(adminUser);
      console.log('🎉 Admin user admin@bazario.com created successfully!');
    }

    console.log('\n📋 Available Credentials:');
    const admins = await userRepository.find({
      where: { role: Role.SUPER_ADMIN },
    });

    admins.forEach(admin => {
      console.log(`📧 Email: ${admin.email}`);
      console.log(`🔑 Password: SuperAdmin123!`);
      console.log(`👤 Name: ${admin.name}`);
      console.log('---');
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}

addAdminUser();
