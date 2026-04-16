import { Injectable } from '@nestjs/common';

/**
 * SafetyFilterService - Ethical AI Content Filtering
 * 
 * All AI-generated content passes through this filter before execution.
 * Blocks: spam tactics, misleading claims, aggressive language, legal violations.
 */

export interface SafetyCheckResult {
    passed: boolean;
    score: number; // 0-1
    violations: string[];
    sanitizedContent?: string;
}

// Blocked patterns (spam, manipulation)
const BLOCKED_PATTERNS = [
    /urgent|act now|limited time|expires today/i,
    /guaranteed|100%|risk-free/i,
    /click here immediately|don't miss out/i,
    /wire transfer|cryptocurrency|bitcoin/i,
    /winner|you've been selected|claim your prize/i,
];

// Required elements for compliance
const REQUIRED_ELEMENTS = {
    email: ['company identity', 'unsubscribe mechanism'],
    linkedin: ['professional context'],
};

// Tone analysis keywords
const AGGRESSIVE_TONE = [
    'must', 'demand', 'insist', 'require immediately',
    'final notice', 'last chance', 'expires',
];

@Injectable()
export class SafetyFilterService {
    /**
     * Check content for safety violations
     */
    checkContent(content: string, channel: 'email' | 'linkedin'): SafetyCheckResult {
        const violations: string[] = [];
        let score = 1.0;

        // Check blocked patterns
        for (const pattern of BLOCKED_PATTERNS) {
            if (pattern.test(content)) {
                violations.push(`Blocked pattern: ${pattern.source}`);
                score -= 0.3;
            }
        }

        // Check aggressive tone
        const aggressiveCount = AGGRESSIVE_TONE.filter(word =>
            content.toLowerCase().includes(word.toLowerCase())
        ).length;
        if (aggressiveCount > 2) {
            violations.push('Excessive aggressive language');
            score -= 0.2;
        }

        // Check content length
        if (content.length < 50) {
            violations.push('Content too short - appears spammy');
            score -= 0.1;
        }
        if (content.length > 2000) {
            violations.push('Content too long - reduce for engagement');
            score -= 0.05;
        }

        // Check for personalization
        if (!content.includes('{{') && !content.includes('{name}')) {
            // No personalization tokens
            score -= 0.05;
        }

        return {
            passed: violations.length === 0 && score >= 0.7,
            score: Math.max(0, score),
            violations,
            sanitizedContent: violations.length === 0 ? content : undefined,
        };
    }

    /**
     * Check frequency limits
     */
    async checkFrequency(branchId: string, prospectId: string, prisma: any): Promise<boolean> {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        const recentOutreach = await prisma.aIOutreach.count({
            where: {
                branchId,
                prospectId,
                sentAt: { gte: weekAgo },
            },
        });

        // Max 3 emails per prospect per week
        return recentOutreach < 3;
    }

    /**
     * Check for bulk spam patterns
     */
    async checkBulkPattern(branchId: string, contentHash: string, prisma: any): Promise<boolean> {
        const hourAgo = new Date(Date.now() - 60 * 60 * 1000);

        // Check if same content sent to many recipients
        const sameContent = await prisma.aIOutreach.count({
            where: {
                branchId,
                contentHash,
                sentAt: { gte: hourAgo },
            },
        });

        // Block if same content to 50+ recipients in an hour
        return sameContent < 50;
    }

    /**
     * Log safety check for audit
     */
    logSafetyCheck(
        branchId: string,
        action: string,
        result: SafetyCheckResult,
        contentHash: string,
    ): void {
        console.log(JSON.stringify({
            timestamp: new Date().toISOString(),
            type: 'SAFETY_CHECK',
            branchId,
            action,
            passed: result.passed,
            score: result.score,
            violations: result.violations,
            contentHash,
        }));
    }

    /**
     * Generate content hash for deduplication
     */
    hashContent(content: string): string {
        const crypto = require('crypto');
        return crypto.createHash('sha256').update(content).digest('hex').substring(0, 16);
    }

    /**
     * Sanitize content - remove potentially harmful elements
     */
    sanitize(content: string): string {
        return content
            .replace(/<script[^>]*>.*?<\/script>/gi, '')
            .replace(/<[^>]*>/g, '')
            .replace(/javascript:/gi, '')
            .trim();
    }
}
