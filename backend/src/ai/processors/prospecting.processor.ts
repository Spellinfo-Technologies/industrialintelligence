import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AI_QUEUES } from '../ai.constants';

/**
 * ProspectingProcessor - AI Prospect Discovery
 * 
 * Discovers and scores potential customers using:
 * - Industry ICP matching
 * - Company enrichment data
 * - Pain point signals
 * - Digital maturity indicators
 */

interface ProspectScanJob {
    branchId: string;
    industry: string;
    criteria?: {
        minEmployees?: number;
        maxEmployees?: number;
        technologies?: string[];
        painPoints?: string[];
    };
}

@Injectable()
@Processor(AI_QUEUES.PROSPECTING)
export class ProspectingProcessor extends WorkerHost {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    async process(job: Job<ProspectScanJob>): Promise<any> {
        const { branchId, industry, criteria } = job.data;

        console.log(`[AI:Prospecting] Starting scan for ${branchId}, industry: ${industry}`);

        try {
            // Step 1: Get industry-specific ICP (Ideal Customer Profile)
            const icp = await this.getIndustryICP(industry);

            // Step 2: Query enrichment data (mock for now - integrate Apollo/Clearbit)
            const candidates = await this.discoverCandidates(industry, criteria);

            // Step 3: Score each candidate
            const scoredCandidates = candidates.map(candidate => ({
                ...candidate,
                score: this.scoreCandidate(candidate, icp),
                confidence: this.calculateConfidence(candidate),
            }));

            // Step 4: Filter high-quality prospects
            const qualifiedProspects = scoredCandidates.filter(c => c.score >= 60);

            // Step 5: Save to database
            for (const prospect of qualifiedProspects) {
                await this.prisma.aIProspect.create({
                    data: {
                        branchId,
                        companyName: prospect.companyName,
                        industry: prospect.industry,
                        score: prospect.score,
                        signals: prospect.signals,
                        contacts: prospect.contacts,
                        confidence: prospect.confidence,
                        source: 'ai:prospecting',
                        status: 'new',
                    },
                });
            }

            console.log(`[AI:Prospecting] Found ${qualifiedProspects.length} qualified prospects`);

            return {
                success: true,
                prospectsFound: qualifiedProspects.length,
                totalScanned: candidates.length,
            };
        } catch (error) {
            console.error('[AI:Prospecting] Error:', error);
            throw error;
        }
    }

    private async getIndustryICP(industry: string): Promise<any> {
        // Industry-specific ideal customer profiles
        const icps: Record<string, any> = {
            corrugation: {
                minEmployees: 50,
                technologies: ['erp', 'mes'],
                painPoints: ['wastage', 'scheduling', 'quality'],
                buyingSignals: ['expansion', 'automation', 'sustainability'],
            },
            pharma: {
                minEmployees: 100,
                technologies: ['lims', 'qms'],
                painPoints: ['compliance', 'batch tracking', 'deviation'],
                buyingSignals: ['fda audit', 'expansion', 'digitalization'],
            },
            textiles: {
                minEmployees: 75,
                technologies: ['erp', 'plm'],
                painPoints: ['inventory', 'dyeing consistency', 'lead time'],
                buyingSignals: ['export growth', 'certification', 'automation'],
            },
            general: {
                minEmployees: 25,
                technologies: ['erp'],
                painPoints: ['efficiency', 'visibility', 'reporting'],
                buyingSignals: ['growth', 'digitalization'],
            },
        };

        return icps[industry] || icps.general;
    }

    private async discoverCandidates(industry: string, criteria?: any): Promise<any[]> {
        // TODO: Integrate with Apollo/Clearbit/ZoomInfo API
        // For now, return mock candidates
        return [
            {
                companyName: 'Sample Manufacturing Co',
                industry,
                signals: { painPoints: ['scheduling', 'quality'], techStack: ['erp'] },
                contacts: [{ name: 'John Doe', title: 'Plant Manager', email: 'john@sample.com' }],
            },
        ];
    }

    private scoreCandidate(candidate: any, icp: any): number {
        let score = 50; // Base score

        // Pain point match
        const matchingPains = (candidate.signals?.painPoints || [])
            .filter((p: string) => icp.painPoints.includes(p));
        score += matchingPains.length * 10;

        // Technology match
        const matchingTech = (candidate.signals?.techStack || [])
            .filter((t: string) => icp.technologies.includes(t));
        score += matchingTech.length * 5;

        // Buying signals
        if (candidate.signals?.buyingSignals) {
            score += 15;
        }

        return Math.min(100, score);
    }

    private calculateConfidence(candidate: any): number {
        let confidence = 0.5;

        if (candidate.contacts?.length > 0) confidence += 0.2;
        if (candidate.signals?.painPoints?.length > 0) confidence += 0.15;
        if (candidate.signals?.techStack?.length > 0) confidence += 0.1;

        return Math.min(1, confidence);
    }
}
