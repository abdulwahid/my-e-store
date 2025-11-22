import { AppDataSource } from '../database/data-source';
import { User, Role } from '../entities/user.entity';
import { Vendor, VendorStatus } from '../entities/vendor.entity';
import * as bcrypt from 'bcrypt';

async function createTestVendor() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const vendorRepository = AppDataSource.getRepository(Vendor);

    // Check if user already exists
    const existingUser = await userRepository.findOne({ 
      where: { email: 'me@mail.com' } 
    });

    if (existingUser) {
      console.log('✅ User me@mail.com already exists');
      await AppDataSource.destroy();
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('TempPassword123!', 12);

    // Create the vendor first
    const vendor = vendorRepository.create({
      name: 'My Test Store',
      slug: 'my-test-store',
      status: VendorStatus.ACTIVE,
      businessType: 'INDIVIDUAL',
      description: 'Test vendor created manually',
      commissionRate: 0.15,
      autoApprove: false,
      emailNotifications: true,
    });
    const savedVendor = await vendorRepository.save(vendor);
    console.log('✅ Created vendor:', savedVendor.name);

    // Create the user
    const user = userRepository.create({
      email: 'me@mail.com',
      passwordHash: hashedPassword,
      name: 'Test Vendor Owner',
      role: Role.VENDOR_OWNER,
      vendorId: savedVendor.id,
    });
    const savedUser = await userRepository.save(user);
    console.log('✅ Created user:', savedUser.email);

    // Update vendor with owner_id
    await vendorRepository.update(savedVendor.id, {
      ownerId: savedUser.id,
    });
    console.log('✅ Linked vendor to owner');

    console.log('\n🎉 Test vendor created successfully!');
    console.log('Login credentials:');
    console.log('Email: me@mail.com');
    console.log('Password: TempPassword123!');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('❌ Error creating test vendor:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

createTestVendor();
