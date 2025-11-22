import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { randomBytes } from 'crypto';

export interface TwoFactorSetupResult {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface TwoFactorVerifyResult {
  isValid: boolean;
  isBackupCode?: boolean;
}

@Injectable()
export class TwoFactorService {
  /**
   * Generate a new 2FA secret and QR code for setup
   */
  async generateTwoFactorSecret(userEmail: string, serviceName: string = 'Bazario'): Promise<TwoFactorSetupResult> {
    // Generate secret
    const secret = speakeasy.generateSecret({
      name: userEmail,
      issuer: serviceName,
      length: 32,
    });

    // Generate QR code URL
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    // Generate backup codes
    const backupCodes = this.generateBackupCodes();

    return {
      secret: secret.base32!,
      qrCodeUrl,
      backupCodes,
    };
  }

  /**
   * Verify a TOTP token
   */
  verifyToken(secret: string, token: string, window: number = 2): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window, // Allow for time drift
    });
  }

  /**
   * Verify a token or backup code
   */
  verifyTwoFactor(
    secret: string,
    token: string,
    backupCodes: string[] = [],
    window: number = 2
  ): TwoFactorVerifyResult {
    // First try TOTP verification
    if (this.verifyToken(secret, token, window)) {
      return { isValid: true, isBackupCode: false };
    }

    // Then try backup codes
    const normalizedToken = token.replace(/\s/g, '').toLowerCase();
    const isBackupCode = backupCodes.some(code => 
      code.toLowerCase() === normalizedToken
    );

    if (isBackupCode) {
      return { isValid: true, isBackupCode: true };
    }

    return { isValid: false };
  }

  /**
   * Generate backup codes for 2FA recovery
   */
  generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    
    for (let i = 0; i < count; i++) {
      // Generate 8-character backup code
      const code = randomBytes(4).toString('hex').toUpperCase();
      // Format as XXXX-XXXX for readability
      const formattedCode = `${code.slice(0, 4)}-${code.slice(4, 8)}`;
      codes.push(formattedCode);
    }

    return codes;
  }

  /**
   * Remove a used backup code from the list
   */
  removeUsedBackupCode(backupCodes: string[], usedCode: string): string[] {
    const normalizedUsedCode = usedCode.replace(/\s/g, '').toLowerCase();
    return backupCodes.filter(code => 
      code.toLowerCase() !== normalizedUsedCode
    );
  }

  /**
   * Check if backup codes need regeneration (less than 3 remaining)
   */
  shouldRegenerateBackupCodes(backupCodes: string[]): boolean {
    return backupCodes.length < 3;
  }

  /**
   * Generate current TOTP for testing purposes (development only)
   */
  generateCurrentToken(secret: string): string {
    return speakeasy.totp({
      secret,
      encoding: 'base32',
    });
  }
}
