import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Role } from '../../entities/user.entity';

@Injectable()
export class VendorScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { user } = request;
    const { vendorId } = request.params;

    // Super admin can access everything
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    // Vendor owner can only access their own vendor data
    if (user.role === Role.VENDOR_OWNER) {
      if (!user.vendorId) {
        throw new ForbiddenException('User is not associated with any vendor');
      }
      
      if (vendorId && user.vendorId !== vendorId) {
        throw new ForbiddenException('Access denied to this vendor data');
      }
      
      return true;
    }

    // Other roles don't have vendor access
    throw new ForbiddenException('Insufficient permissions');
  }
}