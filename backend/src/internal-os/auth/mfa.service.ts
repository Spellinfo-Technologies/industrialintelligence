import { Injectable } from '@nestjs/common';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

/**
 * MfaService - TOTP-based Multi-Factor Authentication
 * 
 * Provides:
 * - TOTP secret generation with QR codes
 * - Token verification (6-digit codes)
 * - Backup code generation and verification
 * 
 * Security:
 * - Secrets should be encrypted at rest (database-level)
 * - Backup codes are bcrypt hashed
 * - QR code shown only once during setup
 */

export interface MfaSetupResult {
    secret: string;
    qrCodeDataUrl: string;
    backupCodes: string[];
}

export interface MfaVerifyResult {
    valid: boolean;
    usedBackupCode?: boolean;
}

const ISSUER = 'Industrial Intelligence';
const BACKUP_CODE_COUNT = 10;

@Injectable()
export class MfaService {
    constructor() {
        // Configure TOTP settings
        authenticator.options = {
            digits: 6,
            step: 30, // 30-second window
            window: 1, // Allow 1 step before/after for clock drift
        };
    }

    /**
     * Generate new MFA setup data (secret + QR code + backup codes)
     */
    async generateSetup(email: string): Promise<MfaSetupResult> {
        // Generate TOTP secret
        const secret = authenticator.generateSecret();

        // Generate OTP auth URL
        const otpauthUrl = authenticator.keyuri(email, ISSUER, secret);

        // Generate QR code as data URL
        const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

        // Generate backup codes
        const backupCodes = this.generateBackupCodes();

        return {
            secret,
            qrCodeDataUrl,
            backupCodes,
        };
    }

    /**
     * Verify TOTP token (6-digit code from authenticator app)
     */
    verifyToken(secret: string, token: string): boolean {
        try {
            return authenticator.verify({ token, secret });
        } catch {
            return false;
        }
    }

    /**
     * Generate backup codes (10 random 8-character codes)
     */
    generateBackupCodes(): string[] {
        const codes: string[] = [];
        for (let i = 0; i < BACKUP_CODE_COUNT; i++) {
            // Generate 8-character alphanumeric code
            const code = crypto.randomBytes(4).toString('hex').toUpperCase();
            codes.push(code);
        }
        return codes;
    }

    /**
     * Hash backup codes for storage
     */
    async hashBackupCodes(codes: string[]): Promise<string[]> {
        const hashed: string[] = [];
        for (const code of codes) {
            const hash = await bcrypt.hash(code, 10);
            hashed.push(hash);
        }
        return hashed;
    }

    /**
     * Verify a backup code against stored hashes
     * Returns the index of the matching code (for removal), or -1 if not found
     */
    async verifyBackupCode(code: string, hashedCodes: string[]): Promise<number> {
        for (let i = 0; i < hashedCodes.length; i++) {
            const match = await bcrypt.compare(code.toUpperCase(), hashedCodes[i]);
            if (match) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Check if MFA should be required for a given role
     */
    isRoleMfaRequired(role: string): boolean {
        const requiredRoles = ['FOUNDER', 'ADMIN'];
        return requiredRoles.includes(role);
    }

    /**
     * Format backup codes for display (with dashes for readability)
     */
    formatBackupCodesForDisplay(codes: string[]): string[] {
        return codes.map(code => `${code.slice(0, 4)}-${code.slice(4)}`);
    }
}
