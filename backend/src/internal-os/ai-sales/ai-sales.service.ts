import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
    EMAIL_TEMPLATES,
    WHATSAPP_TEMPLATES,
    ROI_TALKING_POINTS,
    AI_SALES_CONFIG,
} from './templates';

type Language = 'en' | 'hi' | 'ta';

interface MessageContext {
    contactName: string;
    companyName: string;
    industry: string;
    senderName?: string;
    proposedDate?: string;
    meetingUrl?: string;
    validDays?: number;
    renewalDate?: string;
    months?: number;
    metric1?: string;
    metric2?: string;
    metric3?: string;
    dateTime?: string;
    sentDate?: string;
    validUntil?: string;
}

/**
 * AI Sales Agent Service
 * 
 * Generates executive-tone messages for B2B sales:
 * - Email campaigns
 * - WhatsApp outreach
 * - Multi-language support
 * 
 * Rules:
 * - NEVER share pricing
 * - ROI-first messaging
 * - Authority positioning
 */
@Injectable()
export class AISalesService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // EMAIL GENERATION
    // =========================================

    /**
     * Generate email content from template
     */
    generateEmail(
        templateKey: keyof typeof EMAIL_TEMPLATES,
        context: MessageContext,
        language: Language = 'en',
    ): { subject: string; body: string } | null {
        const template = EMAIL_TEMPLATES[templateKey] as Record<string, { subject: string; body: string }>;
        if (!template) return null;

        const langTemplate = template[language] || template['en'];
        if (!langTemplate) return null;

        return {
            subject: this.interpolate(langTemplate.subject, context),
            body: this.interpolate(langTemplate.body, context),
        };
    }

    /**
     * Generate initial outreach email
     */
    async generateOutreachEmail(
        leadId: string,
        language: Language = 'en',
    ) {
        const lead = await this.prisma.websiteLead.findUnique({
            where: { id: leadId },
            include: { assignedTo: true },
        });

        if (!lead) return null;

        const context: MessageContext = {
            contactName: lead.name,
            companyName: lead.company,
            industry: lead.industry,
            senderName: lead.assignedTo?.name || 'Strategy Team',
        };

        return this.generateEmail('INITIAL_OUTREACH', context, language);
    }

    /**
     * Generate demo follow-up email
     */
    async generateDemoFollowup(
        crmCompanyId: string,
        proposedDate: string,
        language: Language = 'en',
    ) {
        const company = await this.prisma.cRMCompany.findUnique({
            where: { id: crmCompanyId },
            include: { contacts: { where: { isPrimary: true } } },
        });

        if (!company) return null;

        const primaryContact = company.contacts[0];

        const context: MessageContext = {
            contactName: primaryContact?.name || 'Team',
            companyName: company.name,
            industry: company.industry,
            proposedDate,
            senderName: 'Strategy Team',
        };

        return this.generateEmail('DEMO_FOLLOWUP', context, language);
    }

    // =========================================
    // WHATSAPP GENERATION
    // =========================================

    /**
     * Generate WhatsApp message from template
     */
    generateWhatsApp(
        templateKey: keyof typeof WHATSAPP_TEMPLATES,
        context: MessageContext,
        language: Language = 'en',
    ): string | null {
        const template = WHATSAPP_TEMPLATES[templateKey] as Record<string, string>;
        if (!template) return null;

        const langTemplate = template[language] || template['en'];
        if (!langTemplate) return null;

        return this.interpolate(langTemplate, context);
    }

    /**
     * Generate WhatsApp initial contact
     */
    async generateWhatsAppOutreach(
        leadId: string,
        language: Language = 'en',
    ) {
        const lead = await this.prisma.websiteLead.findUnique({
            where: { id: leadId },
        });

        if (!lead) return null;

        const context: MessageContext = {
            contactName: lead.name,
            companyName: lead.company,
            industry: lead.industry,
        };

        return this.generateWhatsApp('INITIAL_CONTACT', context, language);
    }

    /**
     * Generate demo confirmation WhatsApp
     */
    async generateDemoConfirmation(
        demoId: string,
        language: Language = 'en',
    ) {
        const demo = await this.prisma.demoBooking.findUnique({
            where: { id: demoId },
            include: {
                crmCompany: {
                    include: { contacts: { where: { isPrimary: true } } },
                },
            },
        });

        if (!demo) return null;

        const primaryContact = demo.crmCompany?.contacts[0];

        const context: MessageContext = {
            contactName: primaryContact?.name || 'Team',
            companyName: demo.crmCompany?.name || '',
            industry: demo.crmCompany?.industry || '',
            dateTime: demo.scheduledAt.toISOString(),
            meetingUrl: demo.meetingUrl || '',
        };

        return this.generateWhatsApp('DEMO_CONFIRMATION', context, language);
    }

    // =========================================
    // ROI TALKING POINTS
    // =========================================

    /**
     * Get industry-specific ROI talking points
     */
    getROITalkingPoints(industry: string): string[] {
        const normalizedIndustry = industry.toLowerCase().replace(/[^a-z]/g, '');

        // Map common variations
        const industryMap: Record<string, keyof typeof ROI_TALKING_POINTS> = {
            corrugation: 'corrugation',
            corrugated: 'corrugation',
            packaging: 'packaging',
            pharma: 'pharma',
            pharmaceutical: 'pharma',
            fmcg: 'fmcg',
            food: 'fmcg',
            automotive: 'automotive',
            auto: 'automotive',
            plastics: 'plastics',
            plastic: 'plastics',
            textiles: 'textiles',
            textile: 'textiles',
        };

        const mappedIndustry = industryMap[normalizedIndustry] || 'packaging';
        return ROI_TALKING_POINTS[mappedIndustry] || ROI_TALKING_POINTS.packaging;
    }

    // =========================================
    // MESSAGE LOGGING
    // =========================================

    /**
     * Log sent message for tracking
     */
    async logMessage(
        type: 'EMAIL' | 'WHATSAPP',
        leadId: string,
        templateKey: string,
        language: string,
        userId?: string,
    ) {
        // Track as signal
        await this.prisma.leadSignal.create({
            data: {
                websiteLeadId: leadId,
                signalType: type === 'EMAIL' ? 'EMAIL_SENT' : 'WHATSAPP_SENT',
                signalValue: templateKey,
                score: 0, // Outbound doesn't add score
                metadata: { language },
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'CREATE',
                resource: 'SalesMessage',
                details: { type, templateKey, leadId, language },
            });
        }
    }

    // =========================================
    // CONTENT VALIDATION
    // =========================================

    /**
     * Validate message doesn't contain forbidden words
     */
    validateMessage(content: string): boolean {
        const lowerContent = content.toLowerCase();

        for (const word of AI_SALES_CONFIG.forbidden) {
            if (lowerContent.includes(word)) {
                return false;
            }
        }

        return true;
    }

    // =========================================
    // HELPERS
    // =========================================

    private interpolate(template: string, context: MessageContext): string {
        let result = template;

        for (const [key, value] of Object.entries(context)) {
            if (value !== undefined) {
                result = result.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
            }
        }

        return result;
    }
}
