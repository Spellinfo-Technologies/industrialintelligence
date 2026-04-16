import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    Patch,
    Delete,
    UseGuards,
    Req,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { InternalAuthService } from './internal-auth.service';
import { FounderOnlyGuard, InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';
import type { Request } from 'express';
import { IsEmail, IsNotEmpty, IsString, IsOptional, MinLength } from 'class-validator';

class LoginDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}

class RefreshDto {
    @IsString()
    @IsNotEmpty()
    refreshToken: string;
}

class CreateUserDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    role: string;

    @IsOptional()
    @IsString()
    phone?: string;
}

@Controller('internal/auth')
export class InternalAuthController {
    constructor(private readonly authService: InternalAuthService) { }

    @Post('login')
    @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 attempts per minute - brute force protection
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto, @Req() req: Request) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];
        return this.authService.login(dto, ipAddress, userAgent);
    }

    @Post('refresh')
    @Throttle({ default: { limit: 30, ttl: 60000 } }) // 30 per minute
    @HttpCode(HttpStatus.OK)
    async refresh(@Body() dto: RefreshDto) {
        return this.authService.refresh(dto.refreshToken);
    }

    // Admin endpoints - Founder only
    @Get('users')
    @UseGuards(InternalPermissionGuard)
    @RequirePermissions(PERMISSIONS.ADMIN_USERS)
    async listUsers() {
        return this.authService.listUsers();
    }

    @Post('users')
    @UseGuards(FounderOnlyGuard)
    async createUser(@Body() dto: CreateUserDto, @Req() req: any) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.authService.createUser(dto, req.user.sub, ipAddress);
    }

    @Patch('users/:id/role')
    @UseGuards(FounderOnlyGuard)
    async updateRole(
        @Param('id') id: string,
        @Body('role') role: string,
        @Req() req: any,
    ) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.authService.updateRole(id, role, req.user.sub, ipAddress);
    }

    @Delete('users/:id')
    @UseGuards(FounderOnlyGuard)
    async deactivateUser(@Param('id') id: string, @Req() req: any) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.authService.deactivateUser(id, req.user.sub, ipAddress);
    }

    // =========================================
    // MFA ENDPOINTS
    // =========================================

    /**
     * Generate MFA setup QR code and backup codes
     * Requires authenticated user
     */
    @Post('mfa/setup')
    @UseGuards(InternalPermissionGuard)
    @HttpCode(HttpStatus.OK)
    async setupMfa(@Req() req: any) {
        return this.authService.setupMfa(req.user.sub);
    }

    /**
     * Enable MFA after verifying TOTP code
     */
    @Post('mfa/enable')
    @UseGuards(InternalPermissionGuard)
    @HttpCode(HttpStatus.OK)
    async enableMfa(@Body() body: { token: string }, @Req() req: any) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.authService.enableMfa(req.user.sub, body.token, ipAddress);
    }

    /**
     * Verify MFA code during login (no auth guard - uses tempToken)
     * CRITICAL: Very strict rate limit - 5 attempts per 5 minutes
     */
    @Post('mfa/verify')
    @Throttle({ default: { limit: 5, ttl: 300000 } }) // 5 attempts per 5 minutes - VERY STRICT
    @HttpCode(HttpStatus.OK)
    async verifyMfa(@Body() body: { tempToken: string; token: string }, @Req() req: Request) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];
        return this.authService.verifyMfa(body.tempToken, body.token, ipAddress, userAgent);
    }

    /**
     * Disable MFA (requires token or Founder privilege)
     */
    @Post('mfa/disable')
    @UseGuards(InternalPermissionGuard)
    @HttpCode(HttpStatus.OK)
    async disableMfa(@Body() body: { userId?: string; token?: string }, @Req() req: any) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        const targetUserId = body.userId || req.user.sub;
        return this.authService.disableMfa(targetUserId, body.token || '', req.user.sub, ipAddress);
    }

    /**
     * Regenerate backup codes (requires current TOTP)
     */
    @Post('mfa/backup-codes')
    @UseGuards(InternalPermissionGuard)
    @HttpCode(HttpStatus.OK)
    async regenerateBackupCodes(@Body() body: { token: string }, @Req() req: any) {
        const ipAddress = req.ip || req.socket.remoteAddress;
        return this.authService.regenerateBackupCodes(req.user.sub, body.token, ipAddress);
    }
}
