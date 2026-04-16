import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * QuotaService - AI Usage Rate Limiting
 * 
 * Enforces per-tenant AI interaction limits:
 * - starter: 100 interactions/month
 * - growth: 500 interactions/month
 * - enterprise: unlimited
 */

export const QUOTA_LIMITS: Record<string, number> = {
    starter: 100,
    growth: 500,
    enterprise: -1, // unlimited
};

@Injectable()
export class QuotaService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Check if tenant has available quota and consume it
     */
    async checkAndConsume(branchId: string, amount: number = 1): Promise<boolean> {
        // Get or create quota record
        let quota = await this.prisma.aIUsageQuota.findUnique({
            where: { branchId },
        });

        if (!quota) {
            // Create default quota (starter tier)
            quota = await this.prisma.aIUsageQuota.create({
                data: {
                    branchId,
                    tier: 'starter',
                    usedThisMonth: 0,
                    resetAt: this.getNextResetDate(),
                },
            });
        }

        // Check if quota needs reset
        if (new Date() > quota.resetAt) {
            await this.prisma.aIUsageQuota.update({
                where: { branchId },
                data: {
                    usedThisMonth: 0,
                    resetAt: this.getNextResetDate(),
                },
            });
            quota.usedThisMonth = 0;
        }

        // Check limit
        const limit = QUOTA_LIMITS[quota.tier] || QUOTA_LIMITS.starter;
        if (limit !== -1 && quota.usedThisMonth + amount > limit) {
            return false;
        }

        // Consume quota
        await this.prisma.aIUsageQuota.update({
            where: { branchId },
            data: { usedThisMonth: { increment: amount } },
        });

        return true;
    }

    /**
     * Get current usage stats
     */
    async getUsage(branchId: string): Promise<{
        tier: string;
        used: number;
        limit: number;
        remaining: number;
        resetAt: Date;
    }> {
        let quota = await this.prisma.aIUsageQuota.findUnique({
            where: { branchId },
        });

        if (!quota) {
            quota = await this.prisma.aIUsageQuota.create({
                data: {
                    branchId,
                    tier: 'starter',
                    usedThisMonth: 0,
                    resetAt: this.getNextResetDate(),
                },
            });
        }

        const limit = QUOTA_LIMITS[quota.tier] || QUOTA_LIMITS.starter;

        return {
            tier: quota.tier,
            used: quota.usedThisMonth,
            limit: limit === -1 ? Infinity : limit,
            remaining: limit === -1 ? Infinity : Math.max(0, limit - quota.usedThisMonth),
            resetAt: quota.resetAt,
        };
    }

    /**
     * Upgrade tenant tier
     */
    async upgradeTier(branchId: string, tier: 'starter' | 'growth' | 'enterprise'): Promise<void> {
        await this.prisma.aIUsageQuota.upsert({
            where: { branchId },
            create: {
                branchId,
                tier,
                usedThisMonth: 0,
                resetAt: this.getNextResetDate(),
            },
            update: { tier },
        });
    }

    private getNextResetDate(): Date {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }
}
