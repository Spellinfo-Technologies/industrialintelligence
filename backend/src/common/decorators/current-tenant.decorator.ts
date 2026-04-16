import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

/**
 * Decorator to extract tenant context (branchId, companyId) from JWT
 * 
 * Usage:
 *   @Get()
 *   findAll(@CurrentTenant('branchId') branchId: string) { ... }
 * 
 *   @Get()
 *   findAll(@CurrentTenant() tenant: TenantContext) { ... }
 */
export const CurrentTenant = createParamDecorator(
    (data: 'branchId' | 'companyId' | undefined, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new UnauthorizedException('User not authenticated');
        }

        if (data) {
            const value = user[data];
            if (!value) {
                throw new UnauthorizedException(`Tenant context missing: ${data}`);
            }
            return value;
        }

        // Return full tenant context
        return {
            userId: user.userId,
            email: user.email,
            role: user.role,
            companyId: user.companyId,
            branchId: user.branchId,
        };
    },
);

/**
 * Type for full tenant context
 */
export interface TenantContext {
    userId: string;
    email: string;
    role: string;
    companyId: string;
    branchId: string;
}
