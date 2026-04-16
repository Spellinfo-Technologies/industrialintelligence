import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Simple role-based access guard
 * Uses the @Roles() decorator to check if user has required role
 * 
 * Roles hierarchy:
 * - admin: Full access to all modules
 * - manager: Branch-level access (production, QC, reports)
 * - qc: Quality Control module only
 * - operator: Production data entry only
 */
@Injectable()
export class RoleGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // Get required roles from @Roles() decorator
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // If no roles are specified, allow access
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (!user) {
            throw new ForbiddenException('User not authenticated');
        }

        const userRole = user.role || 'operator';

        // Admin has access to everything
        if (userRole === 'admin') {
            return true;
        }

        // Check if user role is in the required roles
        if (requiredRoles.includes(userRole)) {
            return true;
        }

        throw new ForbiddenException(
            `Access denied. Required roles: ${requiredRoles.join(' or ')}. Your role: ${userRole}`
        );
    }
}
