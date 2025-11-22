#!/usr/bin/env ts-node

import { config } from 'dotenv';
import { AppDataSource } from '../database/data-source';
import { User, Role } from '../entities/user.entity';

// Load environment variables
config();

async function checkAdmin() {
  try {
    console.log('🚀 Connecting to database...');
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    const userRepository = AppDataSource.getRepository(User);
    
    console.log('👤 Checking for super admin users...');
    const admins = await userRepository.find({
      where: { role: Role.SUPER_ADMIN },
    });

    if (admins.length === 0) {
      console.log('❌ No super admin users found');
    } else {
      console.log(`✅ Found ${admins.length} super admin user(s):`);
      admins.forEach(admin => {
        console.log(`📧 Email: ${admin.email}`);
        console.log(`👤 Name: ${admin.name}`);
        console.log(`🆔 ID: ${admin.id}`);
        console.log(`📅 Created: ${admin.createdAt}`);
        console.log(`🔐 Has Password Hash: ${admin.passwordHash ? 'Yes' : 'No'}`);
        console.log('---');
      });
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

checkAdmin();
