import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export interface JWTPayload {
  sub: string;
  email: string;
  role: 'SUPER_ADMIN' | 'VENDOR_OWNER' | 'CUSTOMER';
  type: 'user' | 'vendor';
  vendorId?: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export class AuthService {
  static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  static verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      return null;
    }
  }

  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static extractTokenFromRequest(request: NextRequest): string | null {
    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    
    // Also check cookies
    const tokenFromCookie = request.cookies.get('auth-token');
    return tokenFromCookie?.value || null;
  }

  static authenticateRequest(request: NextRequest): JWTPayload | null {
    const token = this.extractTokenFromRequest(request);
    if (!token) return null;
    
    return this.verifyToken(token);
  }

  static requireAuth(request: NextRequest, requiredRole?: string): JWTPayload {
    const payload = this.authenticateRequest(request);
    
    if (!payload) {
      throw new Error('Authentication required');
    }

    if (requiredRole && payload.role !== requiredRole) {
      throw new Error('Insufficient permissions');
    }

    return payload;
  }

  static requireAdmin(request: NextRequest): JWTPayload {
    return this.requireAuth(request, 'SUPER_ADMIN');
  }

  static requireVendor(request: NextRequest): JWTPayload {
    return this.requireAuth(request, 'vendor');
  }

  static getAuthHeaders(request: NextRequest): { [key: string]: string } {
    const token = this.extractTokenFromRequest(request);
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    };
  }
}
