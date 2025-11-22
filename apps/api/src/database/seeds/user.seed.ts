import { AppDataSource } from '../data-source';
import { User, Role } from '../../entities/user.entity';
import { CustomerProfile } from '../../entities/customer-profile.entity';
import * as bcrypt from 'bcrypt';

export async function seedUsers() {
  const userRepository = AppDataSource.getRepository(User);
  const customerProfileRepository = AppDataSource.getRepository(CustomerProfile);

  // Create Super Admin
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  let admin = await userRepository.findOne({ where: { email: 'admin@example.com' } });
  
  if (!admin) {
    admin = userRepository.create({
      email: 'admin@example.com',
      passwordHash: adminPassword,
      name: 'Super Admin',
      role: Role.SUPER_ADMIN,
    });
    await userRepository.save(admin);
    console.log('✅ Created Super Admin');
  }

  // Create Vendor Owner
  const vendorOwnerPassword = await bcrypt.hash('Vendor@123', 10);
  let vendorOwner = await userRepository.findOne({ where: { email: 'vendor@example.com' } });
  
  if (!vendorOwner) {
    vendorOwner = userRepository.create({
      email: 'vendor@example.com',
      passwordHash: vendorOwnerPassword,
      name: 'John Vendor',
      role: Role.VENDOR_OWNER,
    });
    await userRepository.save(vendorOwner);
    console.log('✅ Created Vendor Owner');
  }

  // Create Customer
  const customerPassword = await bcrypt.hash('Customer@123', 10);
  let customer = await userRepository.findOne({ where: { email: 'customer@example.com' } });
  
  if (!customer) {
    customer = userRepository.create({
      email: 'customer@example.com',
      passwordHash: customerPassword,
      name: 'Jane Customer',
      role: Role.CUSTOMER,
    });
    await userRepository.save(customer);

    // Create Customer Profile
    const customerProfile = customerProfileRepository.create({
      userId: customer.id,
      phone: '+92-300-1234567',
    });
    await customerProfileRepository.save(customerProfile);
    
    console.log('✅ Created Customer with profile');
  }
}
