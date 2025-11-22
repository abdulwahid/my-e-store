import { 
  Controller, 
  Post, 
  Get, 
  Body, 
  Req, 
  UnauthorizedException,
  BadRequestException,
  ConflictException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import { User } from '../entities/user.entity';
import { TwoFactorService } from './two-factor.service';
import { AuthService } from './auth.service';

interface Enable2FADto {
  token: string;
}

interface Verify2FADto {
  token: string;
}

interface DisableKey2FADto {
  password: string;
  token: string;
}

@Controller('auth/2fa')
export class TwoFactorController {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private twoFactorService: TwoFactorService,
    private authService: AuthService,
  ) {}

  /**
   * Step 1: Setup 2FA - Generate secret and QR code
   */
  @Post('setup')
  async setup(@Req() req: Request) {
    const user = await this.getUserFromRequest(req);
    
    if (user.twoFactorEnabled) {
      throw new ConflictException('2FA is already enabled for this account');
    }

    const setupResult = await this.twoFactorService.generateTwoFactorSecret(
      user.email,
      'Bazario Admin'
    );

    // Temporarily store the secret (in production, consider using Redis)
    // For now, we'll store it in the user record but not enable 2FA yet
    await this.userRepository.update(user.id, {
      twoFactorSecret: setupResult.secret,
      backupCodes: setupResult.backupCodes,
      lastBackupCodesGeneratedAt: new Date(),
    });

    return {
      qrCodeUrl: setupResult.qrCodeUrl,
      backupCodes: setupResult.backupCodes,
      message: 'Scan the QR code with your authenticator app and verify with a token to complete setup',
    };
  }

  /**
   * Step 2: Enable 2FA - Verify token and enable
   */
  @Post('enable')
  async enable(@Body() enableDto: Enable2FADto, @Req() req: Request) {
    const user = await this.getUserFromRequest(req);

    if (user.twoFactorEnabled) {
      throw new ConflictException('2FA is already enabled');
    }

    if (!user.twoFactorSecret) {
      throw new BadRequestException('Please setup 2FA first by calling /auth/2fa/setup');
    }

    // Verify the token
    const isValid = this.twoFactorService.verifyToken(user.twoFactorSecret, enableDto.token);
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid 2FA token');
    }

    // Enable 2FA
    await this.userRepository.update(user.id, {
      twoFactorEnabled: true,
    });

    return {
      message: '2FA has been successfully enabled',
      backupCodes: user.backupCodes,
      warning: 'Save your backup codes in a secure location. You will need them if you lose access to your authenticator app.',
    };
  }

  /**
   * Verify 2FA token during login
   */
  @Post('verify')
  async verify(@Body() verifyDto: Verify2FADto, @Req() req: Request) {
    const user = await this.getUserFromRequest(req);

    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new BadRequestException('2FA is not enabled for this account');
    }

    const verifyResult = this.twoFactorService.verifyTwoFactor(
      user.twoFactorSecret,
      verifyDto.token,
      user.backupCodes || []
    );

    if (!verifyResult.isValid) {
      throw new UnauthorizedException('Invalid 2FA token or backup code');
    }

    // If a backup code was used, remove it from the list
    if (verifyResult.isBackupCode) {
      const updatedBackupCodes = this.twoFactorService.removeUsedBackupCode(
        user.backupCodes || [],
        verifyDto.token
      );

      await this.userRepository.update(user.id, {
        backupCodes: updatedBackupCodes,
      });

      const shouldRegenerate = this.twoFactorService.shouldRegenerateBackupCodes(updatedBackupCodes);
      
      return {
        verified: true,
        backupCodeUsed: true,
        remainingBackupCodes: updatedBackupCodes.length,
        shouldRegenerateBackupCodes: shouldRegenerate,
        message: shouldRegenerate 
          ? 'Backup code verified. Warning: You have less than 3 backup codes remaining. Consider regenerating them.'
          : 'Backup code verified successfully',
      };
    }

    return {
      verified: true,
      backupCodeUsed: false,
      message: '2FA token verified successfully',
    };
  }

  /**
   * Disable 2FA
   */
  @Post('disable')
  async disable(@Body() disableDto: DisableKey2FADto, @Req() req: Request) {
    const user = await this.getUserFromRequest(req);

    if (!user.twoFactorEnabled) {
      throw new BadRequestException('2FA is not enabled for this account');
    }

    // Verify password
    const isPasswordValid = await this.authService.comparePassword(disableDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    // Verify 2FA token
    const isTokenValid = this.twoFactorService.verifyToken(user.twoFactorSecret!, disableDto.token);
    if (!isTokenValid) {
      throw new UnauthorizedException('Invalid 2FA token');
    }

    // Disable 2FA
    await this.userRepository.update(user.id, {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      backupCodes: null,
      lastBackupCodesGeneratedAt: null,
    });

    return {
      message: '2FA has been successfully disabled',
    };
  }

  /**
   * Get 2FA status
   */
  @Get('status')
  async getStatus(@Req() req: Request) {
    const user = await this.getUserFromRequest(req);

    return {
      enabled: user.twoFactorEnabled,
      backupCodesCount: user.backupCodes?.length || 0,
      lastBackupCodesGenerated: user.lastBackupCodesGeneratedAt,
    };
  }

  /**
   * Regenerate backup codes
   */
  @Post('backup-codes/regenerate')
  async regenerateBackupCodes(@Body() body: { token: string }, @Req() req: Request) {
    const user = await this.getUserFromRequest(req);

    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new BadRequestException('2FA is not enabled for this account');
    }

    // Verify 2FA token
    const isValid = this.twoFactorService.verifyToken(user.twoFactorSecret, body.token);
    if (!isValid) {
      throw new UnauthorizedException('Invalid 2FA token');
    }

    // Generate new backup codes
    const newBackupCodes = this.twoFactorService.generateBackupCodes();

    await this.userRepository.update(user.id, {
      backupCodes: newBackupCodes,
      lastBackupCodesGeneratedAt: new Date(),
    });

    return {
      backupCodes: newBackupCodes,
      message: 'New backup codes generated. Save them in a secure location.',
      warning: 'Your old backup codes are no longer valid.',
    };
  }

  /**
   * Helper method to get authenticated user
   */
  private async getUserFromRequest(req: Request): Promise<User> {
    const token = this.authService.extractTokenFromRequest(req as any);
    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    const payload = this.authService.verifyToken(token);
    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    const user = await this.userRepository.findOne({ 
      where: { id: payload.id },
      select: ['id', 'email', 'passwordHash', 'twoFactorEnabled', 'twoFactorSecret', 'backupCodes', 'lastBackupCodesGeneratedAt']
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}
