import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, Role } from '../../entities/user.entity';

export class CreateSuperAdminSeed {
  public async run(dataSource: DataSource): Promise<void> {
    const userRepository = dataSource.getRepository(User);

    // Check if super admin already exists
    const existingAdmin = await userRepository.findOne({
      where: { role: Role.SUPER_ADMIN },
    });

    if (existingAdmin) {
      console.log('✅ Super admin already exists:', existingAdmin.email);
      return;
    }

    // Default super admin credentials
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@bazario.com';
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!';
    const adminName = process.env.SUPER_ADMIN_NAME || 'Super Administrator';

    // Hash the password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

    // Create super admin user
    const superAdmin = userRepository.create({
      email: adminEmail,
      passwordHash: hashedPassword,
      name: adminName,
      role: Role.SUPER_ADMIN,
      vendorId: null,
    });

    await userRepository.save(superAdmin);

    console.log('🎉 Super admin created successfully!');
    console.log('📧 Email:', adminEmail);
    console.log('🔑 Password:', adminPassword);
    console.log('⚠️  IMPORTANT: Change the default password after first login!');
    console.log('🔐 Consider enabling 2FA for enhanced security.');
  }
}
