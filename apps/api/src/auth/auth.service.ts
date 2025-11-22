import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { User, Role } from '../entities/user.entity';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  vendorId?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.passwordHash)) {
      return user;
    }
    return null;
  }

  async login(loginDto: LoginDto): Promise<{ user: Partial<User>; tokens: AuthTokens; rememberMe?: boolean }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user, loginDto.rememberMe);
    
    // Remove sensitive data
    const { passwordHash, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      tokens,
      rememberMe: loginDto.rememberMe,
    };
  }

  async adminLogin(loginDto: LoginDto): Promise<{ user: Partial<User>; tokens: AuthTokens }> {
    // Find admin user
    const user = await this.usersService.findByEmailAndRole(loginDto.email, Role.SUPER_ADMIN);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);
    
    // Remove sensitive data
    const { passwordHash: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      tokens,
    };
  }

  async register(registerDto: RegisterDto): Promise<{ user: Partial<User>; tokens: AuthTokens }> {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(registerDto.password, saltRounds);

    // Create user
    const user = await this.usersService.create({
      ...registerDto,
      passwordHash,
    });

    const tokens = await this.generateTokens(user);
    
    // Remove sensitive data
    const { passwordHash: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      tokens,
    };
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: User, rememberMe?: boolean): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      vendorId: user.vendorId,
    };

    // Extend token expiry if rememberMe is true
    const accessTokenExpiry = rememberMe 
      ? this.configService.get('JWT_REMEMBER_EXPIRES_IN', '30d') 
      : this.configService.get('JWT_EXPIRES_IN', '15m');
    
    const refreshTokenExpiry = rememberMe 
      ? this.configService.get('JWT_REFRESH_REMEMBER_EXPIRES_IN', '90d') 
      : this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: accessTokenExpiry,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: refreshTokenExpiry,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async getUserFromToken(token: string): Promise<User | null> {
    try {
      const payload = this.jwtService.verify(token);
      return this.usersService.findById(payload.sub);
    } catch {
      return null;
    }
  }

  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  extractTokenFromRequest(req: any): string | null {
    const authHeader = req.headers?.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }

  verifyToken(token: string): any {
    try {
      return this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });
    } catch {
      return null;
    }
  }

  async getUserWithRelations(userId: string): Promise<Partial<User> | null> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: [
        'vendor',
        'ownedVendor',
        'customerProfile',
        'addresses',
        'carts',
        'orders',
        'reviews',
      ],
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        vendorId: true,
        twoFactorEnabled: true,
        createdAt: true,
        updatedAt: true,
        // Relations
        vendor: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
          status: true,
        },
        ownedVendor: {
          id: true,
          name: true,
          slug: true,
          logoUrl: true,
          status: true,
        },
        customerProfile: {
          id: true,
          phone: true,
          defaultAddressId: true,
        },
        addresses: {
          id: true,
          name: true,
          line1: true,
          line2: true,
          city: true,
          state: true,
          country: true,
          postalCode: true,
          isDefault: true,
        },
      },
    });

    if (!user) {
      return null;
    }

    // Remove sensitive data
    const { passwordHash, twoFactorSecret, backupCodes, ...userWithoutSensitiveData } = user as any;
    
    return userWithoutSensitiveData;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    // Find the user
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Check if new password is different from current
    const isSamePassword = await bcrypt.compare(newPassword, user.passwordHash);
    if (isSamePassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update user password
    await this.userRepository.update(userId, {
      passwordHash: hashedNewPassword,
      updatedAt: new Date(),
    });

    return {
      message: 'Password changed successfully',
    };
  }

  async requestPasswordReset(email: string) {
    // Find user by email (case insensitive)
    const user = await this.userRepository.findOne({ 
      where: { 
        email: email.toLowerCase() 
      },
      relations: ['vendor', 'ownedVendor']
    });

    if (!user) {
      // Don't reveal if email exists or not for security
      return {
        message: 'If an account with that email exists, you will receive a password reset link.',
      };
    }

    // Only allow password reset for vendor owners
    if (user.role !== Role.VENDOR_OWNER) {
      return {
        message: 'If an account with that email exists, you will receive a password reset link.',
      };
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Save token to database
    await this.userRepository.update(user.id, {
      resetToken,
      resetTokenExpires,
      updatedAt: new Date(),
    });

    // TODO: Send email with reset link
    // For now, we'll return the token (in production, this should be sent via email)
    console.log(`Password reset token for ${email}: ${resetToken}`);

    return {
      message: 'If an account with that email exists, you will receive a password reset link.',
      // Remove this in production:
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    // Find user by reset token
    const user = await this.userRepository.findOne({
      where: {
        resetToken: token,
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Check if token is expired
    if (!user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      // Clear expired token
      await this.userRepository.update(user.id, {
        resetToken: null,
        resetTokenExpires: null,
        updatedAt: new Date(),
      });
      throw new BadRequestException('Reset token has expired');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token
    await this.userRepository.update(user.id, {
      passwordHash: hashedNewPassword,
      resetToken: null,
      resetTokenExpires: null,
      updatedAt: new Date(),
    });

    return {
      message: 'Password has been reset successfully',
    };
  }

  async validateResetToken(token: string) {
    const user = await this.userRepository.findOne({
      where: {
        resetToken: token,
      },
      select: ['id', 'email', 'resetTokenExpires'],
    });

    if (!user) {
      throw new BadRequestException('Invalid reset token');
    }

    if (!user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      // Clear expired token
      await this.userRepository.update(user.id, {
        resetToken: null,
        resetTokenExpires: null,
        updatedAt: new Date(),
      });
      throw new BadRequestException('Reset token has expired');
    }

    return {
      valid: true,
      email: user.email,
    };
  }
}