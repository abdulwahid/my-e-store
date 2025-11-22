const { AppDataSource } = require('./src/database/data-source');
const bcrypt = require('bcrypt');

async function checkUser() {
  try {
    await AppDataSource.initialize();
    
    const userRepository = AppDataSource.getRepository('User');
    const user = await userRepository.findOne({ 
      where: { email: 'me@mail.com' },
      relations: ['vendor', 'ownedVendor']
    });

    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('✅ User found:');
    console.log('ID:', user.id);
    console.log('Email:', user.email);
    console.log('Name:', user.name);
    console.log('Role:', user.role);
    console.log('Vendor ID:', user.vendorId);
    console.log('Password Hash:', user.passwordHash);
    
    // Test password
    const passwordMatch = await bcrypt.compare('TempPassword123!', user.passwordHash);
    console.log('Password "TempPassword123!" matches:', passwordMatch);

    if (user.vendor) {
      console.log('Vendor:', user.vendor.name, '- Status:', user.vendor.status);
    }
    if (user.ownedVendor) {
      console.log('Owned Vendor:', user.ownedVendor.name, '- Status:', user.ownedVendor.status);
    }

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error:', error);
    await AppDataSource.destroy();
  }
}

checkUser();
