import { AppDataSource } from '../data-source';
import { Vendor, VendorStatus } from '../../entities/vendor.entity';
import { User, Role } from '../../entities/user.entity';

export async function seedVendors() {
  const vendorRepository = AppDataSource.getRepository(Vendor);
  const userRepository = AppDataSource.getRepository(User);

  // Get vendor owner
  const vendorOwner = await userRepository.findOne({ 
    where: { email: 'vendor@example.com' } 
  });

  if (!vendorOwner) {
    console.log('❌ Vendor owner not found');
    return;
  }

  // Create vendor
  let vendor = await vendorRepository.findOne({ where: { slug: 'tech-store' } });
  if (!vendor) {
    vendor = vendorRepository.create({
      name: 'Tech Store',
      slug: 'tech-store',
      status: VendorStatus.ACTIVE,
      ownerId: vendorOwner.id,
    });
    await vendorRepository.save(vendor);

    // Update vendor owner with vendorId
    await userRepository.update(vendorOwner.id, { 
      vendorId: vendor.id,
      role: Role.VENDOR_OWNER 
    });

    console.log('✅ Created Vendor and linked to owner');
  }
}
