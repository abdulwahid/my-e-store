import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple JWT payload interface for middleware
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  vendorId?: string;
  exp: number;
}

function parseJwtPayload(token: string): JwtPayload | null {
  try {
    // Simple JWT parsing - just decode the payload without verification
    // Note: This is for route protection only, not security validation
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = JSON.parse(atob(parts[1]));
    
    // Check if token is expired
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    
    return payload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  // MVP: No authentication protection - allow all routes
  // This is intentionally simplified for MVP frontend development
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
