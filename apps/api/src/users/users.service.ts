import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, Role } from '../entities/user.entity';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(data: CreateUserDto & { passwordHash: string }): Promise<User> {
    const user = this.userRepository.create({
      ...data,
      role: data.role || Role.CUSTOMER, // Default to CUSTOMER if no role provided
    });
    return this.userRepository.save(user);
  }

  async findAll(role?: Role): Promise<User[]> {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.vendor', 'vendor')
      .leftJoinAndSelect('user.customerProfile', 'customerProfile')
      .select([
        'user.id',
        'user.email',
        'user.name',
        'user.role',
        'user.vendorId',
        'user.createdAt',
        'user.updatedAt',
        'vendor.id',
        'vendor.name',
        'vendor.slug',
        'customerProfile.phone',
      ])
      .orderBy('user.createdAt', 'DESC');

    if (role) {
      queryBuilder.where('user.role = :role', { role });
    }

    return queryBuilder.getMany();
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['vendor', 'customerProfile'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['vendor', 'customerProfile'],
    });
  }

  async findByEmailAndRole(email: string, role: Role): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email, role },
      relations: ['vendor', 'customerProfile'],
    });
  }

  async update(id: string, data: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.delete(id);
  }

  async getStats() {
    const [totalUsers, totalCustomers, totalVendorOwners, totalSuperAdmins] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { role: Role.CUSTOMER } }),
      this.userRepository.count({ where: { role: Role.VENDOR_OWNER } }),
      this.userRepository.count({ where: { role: Role.SUPER_ADMIN } }),
    ]);

    return {
      totalUsers,
      totalCustomers,
      totalVendorOwners,
      totalSuperAdmins,
    };
  }
}