import {
    Injectable,
    NestMiddleware,
    ForbiddenException,
    UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { setTenantContext as setPrismaTenantContext } from '../../prisma/tenant-prisma.extension';

/**
 * TenantMiddleware - Phase 1 Security Foundation
 * 
 * Enforces tenant context on all requests. Security must NOT depend on developer discipline.
 * 
 * This middleware:
 * 1. Validates that authenticated requests have proper tenant context
 * 2. Injects tenant context into request for downstream use
 * 3. Prevents cross-tenant requests by validating headers match JWT claims
 * 4. Logs all tenant context for audit
 * 5. Sets Prisma tenant context for automatic query filtering
 */

export interface TenantContext {
    branchId: string;
    companyId: string;
    industryId?: string;
    industryCode?: string;
}

// Extend Express Request type
declare global {
    namespace Express {
        interface Request {
            tenantContext?: TenantContext;
        }
    }
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
    // Endpoints that don't require tenant context
    private readonly publicPaths = [
        '/api/health',
        '/api/auth/login',
        '/api/auth/register',
        '/api/auth/refresh',
        '/api/internal/auth/login',
        '/api/internal/auth/refresh',
        '/docs',
        '/swagger',
        '/',
    ];

    use(req: Request, res: Response, next: NextFunction) {
        // Skip public paths
        if (this.isPublicPath(req.path)) {
            return next();
        }

        // Skip if no user (will be caught by auth guard)
        const user = (req as any).user;
        if (!user) {
            return next();
        }

        // Internal OS endpoints use different context
        if (req.path.startsWith('/api/internal')) {
            return this.handleInternalContext(req, user, next);
        }

        // Customer endpoints require full tenant context
        return this.handleCustomerContext(req, user, next);
    }

    private isPublicPath(path: string): boolean {
        return this.publicPaths.some(
            (publicPath) =>
                path === publicPath ||
                path.startsWith(publicPath + '/') ||
                path.startsWith(publicPath + '?'),
        );
    }

    private handleInternalContext(
        req: Request,
        user: any,
        next: NextFunction,
    ) {
        // Internal users don't have branch context, but need role validation
        if (!user.internalRole) {
            throw new ForbiddenException(
                'Internal endpoint requires internal user context',
            );
        }

        // Internal context (no tenant scoping, permission-based access)
        req.tenantContext = {
            branchId: 'internal',
            companyId: 'internal',
            industryId: undefined,
            industryCode: undefined,
        };

        // Set Prisma tenant context for internal operations
        setPrismaTenantContext({
            branchId: 'internal',
            companyId: 'internal',
            userId: user.sub,
        });

        return next();
    }

    private handleCustomerContext(
        req: Request,
        user: any,
        next: NextFunction,
    ) {
        // Validate user has tenant context
        if (!user.branchId || !user.companyId) {
            throw new ForbiddenException(
                'Request requires tenant context. User must be associated with a branch.',
            );
        }

        // Check for header override attempts (security)
        const headerBranchId = req.headers['x-branch-id'] as string;
        if (headerBranchId && headerBranchId !== user.branchId) {
            // Potential cross-tenant attack
            console.warn(
                `[SECURITY] Cross-tenant attempt: User ${user.sub} (branch: ${user.branchId}) tried to access branch: ${headerBranchId}`,
            );
            throw new ForbiddenException(
                'Tenant context mismatch. Access denied.',
            );
        }

        // Inject validated tenant context
        req.tenantContext = {
            branchId: user.branchId,
            companyId: user.companyId,
            industryId: user.company?.industryId,
            industryCode: user.company?.industry?.code,
        };

        // Set Prisma tenant context for automatic query filtering
        setPrismaTenantContext({
            branchId: user.branchId,
            companyId: user.companyId,
            userId: user.sub,
        });

        return next();
    }
}

/**
 * Utility function to get current tenant context from request
 * Use in services that need tenant-scoped queries
 */
export function getTenantContext(req: Request): TenantContext {
    if (!req.tenantContext) {
        throw new UnauthorizedException('Tenant context not available');
    }
    return req.tenantContext;
}

/**
 * Decorator for controllers that require tenant context
 */
export function RequiresTenantContext() {
    return function (
        target: any,
        propertyKey: string,
        descriptor: PropertyDescriptor,
    ) {
        const originalMethod = descriptor.value;
        descriptor.value = function (...args: any[]) {
            const request = args.find(
                (arg) => arg && typeof arg === 'object' && 'tenantContext' in arg,
            );
            if (!request?.tenantContext) {
                throw new ForbiddenException('Tenant context required');
            }
            return originalMethod.apply(this, args);
        };
        return descriptor;
    };
}
