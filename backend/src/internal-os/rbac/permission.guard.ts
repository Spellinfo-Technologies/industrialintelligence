import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, hasPermission } from './permissions';

// Decorator to set required permissions on routes
export const RequirePermissions = (...permissions: Permission[]) =>
    SetMetadata('permissions', permissions);

// Decorator to allow only specific internal roles
export const RequireRoles = (...roles: string[]) =>
    SetMetadata('roles', roles);

@Injectable()
export class InternalPermissionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        // Get required permissions from route metadata
        const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
            'permissions',
            [context.getHandler(), context.getClass()],
        );

        // Get required roles from route metadata
        const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);

        // If no permissions or roles required, allow access
        if (!requiredPermissions?.length && !requiredRoles?.length) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Must have authenticated internal user
        if (!user || !user.internalRole) {
            throw new ForbiddenException('Internal authentication required');
        }

        const userRole = user.internalRole;

        // Check role requirement
        if (requiredRoles?.length) {
            if (!requiredRoles.includes(userRole)) {
                throw new ForbiddenException(
                    `Access denied. Required role: ${requiredRoles.join(' or ')}`,
                );
            }
        }

        // Check permission requirement (any of the required permissions)
        if (requiredPermissions?.length) {
            const hasAnyPermission = requiredPermissions.some((permission) =>
                hasPermission(userRole, permission),
            );

            if (!hasAnyPermission) {
                throw new ForbiddenException(
                    `Access denied. Required permission: ${requiredPermissions.join(' or ')}`,
                );
            }
        }

        return true;
    }
}

// Guard that requires FOUNDER role only
@Injectable()
export class FounderOnlyGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || user.internalRole !== 'FOUNDER') {
            throw new ForbiddenException('Founder access only');
        }

        return true;
    }
}
