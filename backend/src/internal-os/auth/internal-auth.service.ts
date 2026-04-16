import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import * as bcrypt from 'bcryptjs';

interface InternalLoginDto {
    email: string;
    password: string;
}

interface InternalTokenPayload {
    sub: string;
    email: string;
    name: string;
    internalRole: string;
    type: 'internal';
}

@Injectable()
export class InternalAuthService {
    private readonly MAX_FAILED_ATTEMPTS = 5;
    private readonly LOCKOUT_DURATION_MINUTES = 30;

    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
        private auditService: AuditService,
    ) { }

    /**
     * Internal user login with security controls + MFA
     */
    async login(dto: InternalLoginDto, ipAddress?: string, userAgent?: string) {
        const user = await this.prisma.internalUser.findUnique({
            where: { email: dto.email.toLowerCase() },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Check if account is locked
        if (user.lockedUntil && user.lockedUntil > new Date()) {
            await this.auditService.logLogin(
                user.id,
                user.email,
                false,
                ipAddress,
                userAgent,
                'Account locked',
            );
            throw new UnauthorizedException(
                `Account locked. Try again after ${user.lockedUntil.toISOString()}`,
            );
        }

        // Check if account is active
        if (!user.isActive) {
            throw new UnauthorizedException('Account deactivated');
        }

        // Verify password
        const isValid = await bcrypt.compare(dto.password, user.password);

        if (!isValid) {
            // Increment failed login counter
            const newFailedCount = user.failedLogins + 1;
            const updates: any = { failedLogins: newFailedCount };

            // Lock account if max attempts exceeded
            if (newFailedCount >= this.MAX_FAILED_ATTEMPTS) {
                updates.lockedUntil = new Date(
                    Date.now() + this.LOCKOUT_DURATION_MINUTES * 60 * 1000,
                );
            }

            await this.prisma.internalUser.update({
                where: { id: user.id },
                data: updates,
            });

            await this.auditService.logLogin(
                user.id,
                user.email,
                false,
                ipAddress,
                userAgent,
                'Invalid password',
            );

            throw new UnauthorizedException('Invalid credentials');
        }

        // Check if MFA is required for this role but not yet enabled
        const mfaRequiredRoles = ['FOUNDER', 'ADMIN'];
        const mfaRequired = mfaRequiredRoles.includes(user.role);
        const mfaSetupRequired = mfaRequired && !user.mfaEnabled;

        // If MFA is enabled, require verification before full access
        if (user.mfaEnabled) {
            // Generate a temporary token for MFA verification step
            const tempPayload = {
                sub: user.id,
                email: user.email,
                type: 'mfa_pending',
                mfaRequired: true,
            };
            const tempToken = this.jwtService.sign(tempPayload, { expiresIn: '5m' });

            await this.auditService.logLogin(
                user.id,
                user.email,
                true,
                ipAddress,
                userAgent,
                'MFA verification pending',
            );

            return {
                mfaRequired: true,
                tempToken,
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                },
            };
        }

        // DEMO MODE: Skip MFA requirement for testing
        // To re-enable MFA: uncomment the block below
        /*
        // SECURITY: FOUNDER/ADMIN MUST have MFA enabled - block full access
        if (mfaSetupRequired) {
            // Issue a restricted token that only allows MFA setup
            const restrictedPayload = {
                sub: user.id,
                email: user.email,
                name: user.name,
                internalRole: user.role,
                type: 'mfa_setup_required', // Restricted token type
                allowedPaths: ['/internal/auth/mfa/setup', '/internal/auth/mfa/enable'],
            };
            const restrictedToken = this.jwtService.sign(restrictedPayload, { expiresIn: '30m' });

            await this.auditService.logLogin(
                user.id,
                user.email,
                true,
                ipAddress,
                userAgent,
                'MFA setup required - restricted access',
            );

            return {
                mfaSetupRequired: true,
                restrictedToken, // NOT a full access token
                message: 'MFA is required for your role. Please set up MFA to continue.',
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                },
            };
        }
        */

        // Reset failed attempts and update last login
        await this.prisma.internalUser.update({
            where: { id: user.id },
            data: {
                failedLogins: 0,
                lockedUntil: null,
                lastLogin: new Date(),
            },
        });

        // Generate tokens
        const payload: InternalTokenPayload = {
            sub: user.id,
            email: user.email,
            name: user.name,
            internalRole: user.role,
            type: 'internal',
        };

        const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
        const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

        // Log successful login
        await this.auditService.logLogin(
            user.id,
            user.email,
            true,
            ipAddress,
            userAgent,
        );

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                avatar: user.avatar,
                mfaEnabled: user.mfaEnabled,
            },
        };
    }

    /**
     * Refresh access token
     */
    async refresh(refreshToken: string) {
        try {
            const payload = this.jwtService.verify<InternalTokenPayload>(refreshToken);

            if (payload.type !== 'internal') {
                throw new UnauthorizedException('Invalid token type');
            }

            // Verify user still exists and is active
            const user = await this.prisma.internalUser.findUnique({
                where: { id: payload.sub },
            });

            if (!user || !user.isActive) {
                throw new UnauthorizedException('User not found or inactive');
            }

            // Generate new access token
            const newPayload: InternalTokenPayload = {
                sub: user.id,
                email: user.email,
                name: user.name,
                internalRole: user.role,
                type: 'internal',
            };

            const accessToken = this.jwtService.sign(newPayload, { expiresIn: '15m' });

            return { accessToken };
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    /**
     * Create internal user (Founder only)
     */
    async createUser(
        data: {
            email: string;
            password: string;
            name: string;
            role: string;
            phone?: string;
        },
        createdById: string,
        ipAddress?: string,
    ) {
        const existing = await this.prisma.internalUser.findUnique({
            where: { email: data.email.toLowerCase() },
        });

        if (existing) {
            throw new BadRequestException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(data.password, 12);

        const user = await this.prisma.internalUser.create({
            data: {
                email: data.email.toLowerCase(),
                password: hashedPassword,
                name: data.name,
                role: data.role as any,
                phone: data.phone,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        // Audit log
        await this.auditService.log({
            userId: createdById,
            action: 'CREATE',
            resource: 'InternalUser',
            resourceId: user.id,
            details: { email: user.email, role: user.role },
            ipAddress,
        });

        return user;
    }

    /**
     * Update internal user role (Founder only)
     */
    async updateRole(
        userId: string,
        newRole: string,
        updatedById: string,
        ipAddress?: string,
    ) {
        const user = await this.prisma.internalUser.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        const oldRole = user.role;

        const updated = await this.prisma.internalUser.update({
            where: { id: userId },
            data: { role: newRole as any },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
            },
        });

        // Audit log role change
        await this.auditService.log({
            userId: updatedById,
            action: 'UPDATE',
            resource: 'InternalUser',
            resourceId: userId,
            changes: { before: { role: oldRole }, after: { role: newRole } },
            ipAddress,
        });

        return updated;
    }

    /**
     * Deactivate internal user
     */
    async deactivateUser(
        userId: string,
        deactivatedById: string,
        ipAddress?: string,
    ) {
        const updated = await this.prisma.internalUser.update({
            where: { id: userId },
            data: { isActive: false },
        });

        await this.auditService.log({
            userId: deactivatedById,
            action: 'DELETE',
            resource: 'InternalUser',
            resourceId: userId,
            details: { action: 'deactivate' },
            ipAddress,
        });

        return { success: true };
    }

    /**
     * List all internal users
     */
    async listUsers() {
        return this.prisma.internalUser.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                isActive: true,
                mfaEnabled: true,
                lastLogin: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    // =========================================
    // MFA METHODS
    // =========================================

    /**
     * Generate MFA setup data (QR code + backup codes)
     */
    async setupMfa(userId: string) {
        const user = await this.prisma.internalUser.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new BadRequestException('User not found');
        }

        if (user.mfaEnabled) {
            throw new BadRequestException('MFA is already enabled');
        }

        // Generate setup data
        const { authenticator } = await import('otplib');
        const QRCode = await import('qrcode');

        const secret = authenticator.generateSecret();
        const otpauthUrl = authenticator.keyuri(user.email, 'Industrial Intelligence', secret);
        const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

        // Generate backup codes
        const { randomBytes } = await import('crypto');
        const bcryptLib = await import('bcryptjs');
        const backupCodes: string[] = [];
        const hashedCodes: string[] = [];

        for (let i = 0; i < 10; i++) {
            const code = randomBytes(4).toString('hex').toUpperCase();
            backupCodes.push(code);
            hashedCodes.push(await bcryptLib.hash(code, 10));
        }

        // Store secret temporarily (will be confirmed on enable)
        await this.prisma.internalUser.update({
            where: { id: userId },
            data: { mfaSecret: secret, mfaBackupCodes: hashedCodes },
        });

        return {
            qrCodeDataUrl,
            secret, // For manual entry
            backupCodes: backupCodes.map(c => `${c.slice(0, 4)}-${c.slice(4)}`),
        };
    }

    /**
     * Enable MFA after verifying first token
     */
    async enableMfa(userId: string, token: string, ipAddress?: string) {
        const user = await this.prisma.internalUser.findUnique({
            where: { id: userId },
        });

        if (!user || !user.mfaSecret) {
            throw new BadRequestException('MFA setup not initiated');
        }

        // Verify token
        const { authenticator } = await import('otplib');
        const isValid = authenticator.verify({ token, secret: user.mfaSecret });

        if (!isValid) {
            throw new BadRequestException('Invalid verification code');
        }

        // Enable MFA
        await this.prisma.internalUser.update({
            where: { id: userId },
            data: { mfaEnabled: true },
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'InternalUser',
            resourceId: userId,
            details: { action: 'mfa_enabled' },
            ipAddress,
        });

        return { success: true, message: 'MFA enabled successfully' };
    }

    /**
     * Verify MFA token and issue full access token
     */
    async verifyMfa(tempToken: string, token: string, ipAddress?: string, userAgent?: string) {
        // Decode temp token
        let decoded: any;
        try {
            decoded = this.jwtService.verify(tempToken);
        } catch {
            throw new UnauthorizedException('Invalid or expired verification token');
        }

        if (decoded.type !== 'mfa_pending') {
            throw new UnauthorizedException('Invalid token type');
        }

        const user = await this.prisma.internalUser.findUnique({
            where: { id: decoded.sub },
        });

        if (!user || !user.mfaSecret) {
            throw new UnauthorizedException('User not found');
        }

        // Try TOTP verification first
        const { authenticator } = await import('otplib');
        let isValid = authenticator.verify({ token, secret: user.mfaSecret });
        let usedBackupCode = false;

        // If TOTP fails, try backup codes
        if (!isValid) {
            const bcryptLib = await import('bcryptjs');
            for (let i = 0; i < user.mfaBackupCodes.length; i++) {
                const match = await bcryptLib.compare(token.replace('-', '').toUpperCase(), user.mfaBackupCodes[i]);
                if (match) {
                    isValid = true;
                    usedBackupCode = true;
                    // Remove used backup code
                    const newCodes = [...user.mfaBackupCodes];
                    newCodes.splice(i, 1);
                    await this.prisma.internalUser.update({
                        where: { id: user.id },
                        data: { mfaBackupCodes: newCodes },
                    });
                    break;
                }
            }
        }

        if (!isValid) {
            // SECURITY: Log failed MFA attempt and increment counter
            const newFailedCount = user.failedLogins + 1;
            const updates: any = { failedLogins: newFailedCount };

            // Lock account if too many failed MFA attempts
            if (newFailedCount >= this.MAX_FAILED_ATTEMPTS) {
                updates.lockedUntil = new Date(
                    Date.now() + this.LOCKOUT_DURATION_MINUTES * 60 * 1000,
                );
            }

            await this.prisma.internalUser.update({
                where: { id: user.id },
                data: updates,
            });

            await this.auditService.logLogin(
                user.id,
                user.email,
                false,
                ipAddress,
                userAgent,
                'Invalid MFA code',
            );

            throw new UnauthorizedException('Invalid verification code');
        }

        // Update last login
        await this.prisma.internalUser.update({
            where: { id: user.id },
            data: { failedLogins: 0, lockedUntil: null, lastLogin: new Date() },
        });

        // Issue full access token
        const payload: InternalTokenPayload = {
            sub: user.id,
            email: user.email,
            name: user.name,
            internalRole: user.role,
            type: 'internal',
        };

        const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
        const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

        await this.auditService.logLogin(user.id, user.email, true, ipAddress, userAgent, 'MFA verified');

        return {
            accessToken,
            refreshToken,
            usedBackupCode,
            remainingBackupCodes: user.mfaBackupCodes.length - (usedBackupCode ? 1 : 0),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                avatar: user.avatar,
                mfaEnabled: user.mfaEnabled,
            },
        };
    }

    /**
     * Disable MFA (requires token verification or Founder override)
     */
    async disableMfa(userId: string, token: string, disabledById: string, ipAddress?: string) {
        const user = await this.prisma.internalUser.findUnique({ where: { id: userId } });
        const disabler = await this.prisma.internalUser.findUnique({ where: { id: disabledById } });

        if (!user) throw new BadRequestException('User not found');
        if (!user.mfaEnabled) throw new BadRequestException('MFA is not enabled');

        // Founders can disable others' MFA, users can disable their own with token
        const isFounder = disabler?.role === 'FOUNDER';
        const isSelf = userId === disabledById;

        if (!isFounder && !isSelf) {
            throw new UnauthorizedException('Only Founders can disable other users MFA');
        }

        if (isSelf && user.mfaSecret) {
            const { authenticator } = await import('otplib');
            const isValid = authenticator.verify({ token, secret: user.mfaSecret });
            if (!isValid) throw new BadRequestException('Invalid verification code');
        }

        await this.prisma.internalUser.update({
            where: { id: userId },
            data: { mfaEnabled: false, mfaSecret: null, mfaBackupCodes: [] },
        });

        await this.auditService.log({
            userId: disabledById,
            action: 'UPDATE',
            resource: 'InternalUser',
            resourceId: userId,
            details: { action: 'mfa_disabled', disabledBy: disabler?.email },
            ipAddress,
        });

        return { success: true };
    }

    /**
     * Regenerate backup codes
     */
    async regenerateBackupCodes(userId: string, token: string, ipAddress?: string) {
        const user = await this.prisma.internalUser.findUnique({ where: { id: userId } });

        if (!user || !user.mfaEnabled || !user.mfaSecret) {
            throw new BadRequestException('MFA is not enabled');
        }

        // Verify current token
        const { authenticator } = await import('otplib');
        const isValid = authenticator.verify({ token, secret: user.mfaSecret });
        if (!isValid) throw new BadRequestException('Invalid verification code');

        // Generate new backup codes
        const { randomBytes } = await import('crypto');
        const bcryptLib = await import('bcryptjs');
        const backupCodes: string[] = [];
        const hashedCodes: string[] = [];

        for (let i = 0; i < 10; i++) {
            const code = randomBytes(4).toString('hex').toUpperCase();
            backupCodes.push(code);
            hashedCodes.push(await bcryptLib.hash(code, 10));
        }

        await this.prisma.internalUser.update({
            where: { id: userId },
            data: { mfaBackupCodes: hashedCodes },
        });

        await this.auditService.log({
            userId,
            action: 'UPDATE',
            resource: 'InternalUser',
            resourceId: userId,
            details: { action: 'backup_codes_regenerated' },
            ipAddress,
        });

        return {
            backupCodes: backupCodes.map(c => `${c.slice(0, 4)}-${c.slice(4)}`),
        };
    }
}
