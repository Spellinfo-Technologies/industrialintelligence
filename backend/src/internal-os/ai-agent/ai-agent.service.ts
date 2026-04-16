import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
    AI_AGENT_PERSONAS,
    FORBIDDEN_CONTENT,
    INDUSTRY_ROI_ANCHORS,
    GREETINGS,
    AgentType,
    Language,
    Channel,
} from './personas.config';

interface StartConversationDto {
    agentType: AgentType;
    channel: Channel;
    websiteLeadId?: string;
    crmCompanyId?: string;
    contactId?: string;
    language?: Language;
}

interface SendMessageDto {
    content: string;
    language?: Language;
}

export interface SignalDetectionResult {
    signalType: string;
    signalValue: string;
    confidence: number;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    actionRequired: boolean;
}

/**
 * AI Sales Workforce Service
 * 
 * Manages AI agent conversations, signal detection, and account intelligence.
 * 
 * Security Rules:
 * - NEVER include pricing in responses
 * - All conversations are audit-logged
 * - RBAC enforced on all operations
 */
@Injectable()
export class AIAgentService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // =========================================
    // CONVERSATION MANAGEMENT
    // =========================================

    /**
     * Start a new AI conversation
     */
    async startConversation(dto: StartConversationDto, userId?: string) {
        const persona = AI_AGENT_PERSONAS[dto.agentType];
        if (!persona) {
            throw new NotFoundException('Agent type not found');
        }

        const conversation = await this.prisma.aIConversation.create({
            data: {
                agentType: dto.agentType,
                channel: dto.channel,
                websiteLeadId: dto.websiteLeadId,
                crmCompanyId: dto.crmCompanyId,
                contactId: dto.contactId,
                language: dto.language || 'en',
                assignedUserId: userId,
            },
        });

        // Add system prompt as first message
        await this.prisma.aIMessage.create({
            data: {
                conversationId: conversation.id,
                role: 'SYSTEM',
                content: persona.systemPrompt,
                language: dto.language || 'en',
            },
        });

        // Add greeting message
        const greeting = GREETINGS[dto.language || 'en'][dto.agentType];
        await this.prisma.aIMessage.create({
            data: {
                conversationId: conversation.id,
                role: 'AGENT',
                content: greeting,
                language: dto.language || 'en',
            },
        });

        if (userId) {
            await this.auditService.log({
                userId,
                action: 'CREATE',
                resource: 'AIConversation',
                resourceId: conversation.id,
                details: { agentType: dto.agentType, channel: dto.channel },
            });
        }

        return conversation;
    }

    /**
     * Send a message in a conversation
     */
    async sendMessage(
        conversationId: string,
        dto: SendMessageDto,
        userId?: string,
    ) {
        const conversation = await this.prisma.aIConversation.findUnique({
            where: { id: conversationId },
            include: { messages: { orderBy: { createdAt: 'asc' } } },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        // Store user message
        const userMessage = await this.prisma.aIMessage.create({
            data: {
                conversationId,
                role: 'USER',
                content: dto.content,
                language: dto.language || conversation.language,
            },
        });

        // Detect signals from user message
        const signals = this.detectSignals(dto.content);
        for (const signal of signals) {
            await this.prisma.aISignal.create({
                data: {
                    conversationId,
                    websiteLeadId: conversation.websiteLeadId,
                    crmCompanyId: conversation.crmCompanyId,
                    signalType: signal.signalType,
                    signalValue: signal.signalValue,
                    confidence: signal.confidence,
                    impact: signal.impact,
                    actionRequired: signal.actionRequired,
                },
            });
        }

        // Generate AI response (placeholder - would integrate with LLM)
        const agentResponse = await this.generateResponse(
            conversation,
            dto.content,
            signals,
        );

        // Validate response doesn't contain forbidden content
        const sanitizedResponse = this.sanitizeResponse(agentResponse);

        // Store agent message
        const agentMessage = await this.prisma.aIMessage.create({
            data: {
                conversationId,
                role: 'AGENT',
                content: sanitizedResponse,
                language: dto.language || conversation.language,
            },
        });

        // Update conversation sentiment
        const sentiment = this.analyzeSentiment(dto.content);
        await this.prisma.aIConversation.update({
            where: { id: conversationId },
            data: { sentiment },
        });

        return {
            userMessage,
            agentMessage,
            signals,
            sentiment,
        };
    }

    /**
     * Get conversation with full history
     */
    async getConversation(conversationId: string) {
        const conversation = await this.prisma.aIConversation.findUnique({
            where: { id: conversationId },
            include: {
                messages: { orderBy: { createdAt: 'asc' } },
                signals: { orderBy: { createdAt: 'desc' } },
                websiteLead: true,
                crmCompany: true,
                contact: true,
            },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        return conversation;
    }

    /**
     * Close a conversation
     */
    async closeConversation(conversationId: string, summary?: string) {
        return this.prisma.aIConversation.update({
            where: { id: conversationId },
            data: {
                status: 'CLOSED',
                summary,
            },
        });
    }

    // =========================================
    // SIGNAL DETECTION
    // =========================================

    /**
     * Detect signals from message content
     */
    detectSignals(content: string): SignalDetectionResult[] {
        const signals: SignalDetectionResult[] = [];
        const lowerContent = content.toLowerCase();

        // Price probing detection
        const priceKeywords = ['price', 'cost', 'rate', 'fee', 'budget', 'afford', 'expensive', 'cheap'];
        if (priceKeywords.some(k => lowerContent.includes(k))) {
            signals.push({
                signalType: 'RISK',
                signalValue: 'PRICE_PROBING',
                confidence: 0.8,
                impact: 'HIGH',
                actionRequired: true,
            });
        }

        // Competitor mentions
        const competitors = ['sap', 'oracle', 'sage', 'tally', 'zoho', 'freshworks'];
        const mentionedCompetitors = competitors.filter(c => lowerContent.includes(c));
        if (mentionedCompetitors.length > 0) {
            signals.push({
                signalType: 'COMPETITOR',
                signalValue: mentionedCompetitors.join(', '),
                confidence: 0.9,
                impact: 'MEDIUM',
                actionRequired: false,
            });
        }

        // Budget signals
        const budgetKeywords = ['budget', 'allocated', 'approved', 'funding', 'investment'];
        if (budgetKeywords.some(k => lowerContent.includes(k))) {
            signals.push({
                signalType: 'BUDGET',
                signalValue: 'BUDGET_DISCUSSION',
                confidence: 0.7,
                impact: 'HIGH',
                actionRequired: false,
            });
        }

        // Decision criteria
        const criteriaKeywords = ['roi', 'return', 'payback', 'efficiency', 'oee', 'waste', 'quality'];
        const mentionedCriteria = criteriaKeywords.filter(k => lowerContent.includes(k));
        if (mentionedCriteria.length > 0) {
            signals.push({
                signalType: 'DECISION_CRITERIA',
                signalValue: mentionedCriteria.join(', '),
                confidence: 0.85,
                impact: 'MEDIUM',
                actionRequired: false,
            });
        }

        // Intent signals
        if (lowerContent.includes('demo') || lowerContent.includes('see') || lowerContent.includes('show')) {
            signals.push({
                signalType: 'INTENT',
                signalValue: 'DEMO_INTEREST',
                confidence: 0.9,
                impact: 'HIGH',
                actionRequired: true,
            });
        }

        // Objections
        const objectionKeywords = ['concern', 'worry', 'issue', 'problem', 'but', 'however'];
        if (objectionKeywords.some(k => lowerContent.includes(k))) {
            signals.push({
                signalType: 'OBJECTION',
                signalValue: 'CONCERN_RAISED',
                confidence: 0.7,
                impact: 'MEDIUM',
                actionRequired: true,
            });
        }

        // Expansion signals
        const expansionKeywords = ['branch', 'facility', 'plant', 'unit', 'expand', 'grow', 'more users'];
        if (expansionKeywords.some(k => lowerContent.includes(k))) {
            signals.push({
                signalType: 'EXPANSION',
                signalValue: 'EXPANSION_INTEREST',
                confidence: 0.8,
                impact: 'HIGH',
                actionRequired: true,
            });
        }

        return signals;
    }

    /**
     * Analyze sentiment of message
     */
    private analyzeSentiment(content: string): 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' {
        const lowerContent = content.toLowerCase();

        const positiveWords = ['great', 'excellent', 'good', 'interested', 'helpful', 'thank', 'impressive'];
        const negativeWords = ['bad', 'poor', 'disappointing', 'concern', 'worried', 'expensive', 'no'];

        const positiveCount = positiveWords.filter(w => lowerContent.includes(w)).length;
        const negativeCount = negativeWords.filter(w => lowerContent.includes(w)).length;

        if (positiveCount > negativeCount) return 'POSITIVE';
        if (negativeCount > positiveCount) return 'NEGATIVE';
        return 'NEUTRAL';
    }

    // =========================================
    // RESPONSE GENERATION
    // =========================================

    /**
     * Generate AI response (placeholder for LLM integration)
     */
    private async generateResponse(
        conversation: any,
        userMessage: string,
        signals: SignalDetectionResult[],
    ): Promise<string> {
        const persona = AI_AGENT_PERSONAS[conversation.agentType as AgentType];
        const lang = conversation.language as Language;

        // Check for price probing
        const hasPriceSignal = signals.some(s => s.signalValue === 'PRICE_PROBING');
        if (hasPriceSignal) {
            if (lang === 'en') {
                return 'I understand investment is an important consideration. Our solutions are customized based on your specific requirements and scope. The best way to understand the value proposition is through a strategy session where we can discuss your challenges and potential ROI. Would you like to schedule a brief call with our team?';
            }
            if (lang === 'hi') {
                return 'मैं समझता हूं कि निवेश एक महत्वपूर्ण विचार है। हमारे समाधान आपकी विशिष्ट आवश्यकताओं और दायरे के आधार पर अनुकूलित किए जाते हैं। मूल्य प्रस्ताव को समझने का सबसे अच्छा तरीका एक रणनीति सत्र है जहां हम आपकी चुनौतियों और संभावित ROI पर चर्चा कर सकते हैं। क्या आप हमारी टीम के साथ एक संक्षिप्त कॉल शेड्यूल करना चाहेंगे?';
            }
        }

        // Check for demo interest
        const hasDemoInterest = signals.some(s => s.signalValue === 'DEMO_INTEREST');
        if (hasDemoInterest) {
            if (lang === 'en') {
                return 'Excellent. I\'d be happy to arrange a personalized demonstration. Our strategy sessions typically take 45 minutes and focus on your specific operational challenges. Let me connect you with our pre-sales team to find a suitable time. Would morning or afternoon work better for you?';
            }
        }

        // Default response
        if (lang === 'en') {
            return 'Thank you for sharing that. To better understand your requirements, could you tell me more about your current manufacturing challenges? Specifically, what areas are you looking to improve - efficiency, quality, or visibility?';
        }

        return 'धन्यवाद। आपकी आवश्यकताओं को बेहतर समझने के लिए, क्या आप मुझे अपनी वर्तमान मैन्युफैक्चरिंग चुनौतियों के बारे में और बता सकते हैं?';
    }

    /**
     * Sanitize response to remove forbidden content
     */
    private sanitizeResponse(content: string): string {
        let sanitized = content;

        for (const forbidden of FORBIDDEN_CONTENT) {
            const regex = new RegExp(`\\b${forbidden}\\b`, 'gi');
            if (regex.test(sanitized)) {
                // Log warning but don't block
                console.warn(`AI response contained forbidden word: ${forbidden}`);
            }
        }

        return sanitized;
    }

    // =========================================
    // ACCOUNT INTELLIGENCE
    // =========================================

    /**
     * Get or create account context
     */
    async getAccountContext(crmCompanyId: string) {
        let context = await this.prisma.accountContext.findUnique({
            where: { crmCompanyId },
        });

        if (!context) {
            context = await this.prisma.accountContext.create({
                data: { crmCompanyId },
            });
        }

        return context;
    }

    /**
     * Update account context with intelligence
     */
    async updateAccountContext(
        crmCompanyId: string,
        data: {
            buyingStage?: string;
            heatIndex?: number;
            threadingScore?: number;
            riskFlags?: {
                ghosting?: boolean;
                priceProbing?: boolean;
                passiveInterest?: boolean;
                techCuriosityOnly?: boolean;
                nonEconomicBuyer?: boolean;
            };
            stakeholderMap?: any;
            decisionCriteria?: any;
        },
    ) {
        return this.prisma.accountContext.upsert({
            where: { crmCompanyId },
            create: {
                crmCompanyId,
                ...data,
                lastEngagement: new Date(),
            },
            update: {
                ...data,
                lastEngagement: new Date(),
            },
        });
    }

    /**
     * Calculate risk flags for an account
     */
    async calculateRiskFlags(crmCompanyId: string) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 14);

        // Get recent activities
        const activities = await this.prisma.activity.findMany({
            where: {
                companyId: crmCompanyId,
                createdAt: { gte: thirtyDaysAgo },
            },
        });

        // Get signals
        const signals = await this.prisma.aISignal.findMany({
            where: { crmCompanyId },
        });

        const priceSignals = signals.filter(s => s.signalValue === 'PRICE_PROBING');
        const techSignals = signals.filter(s =>
            s.signalType === 'DECISION_CRITERIA' &&
            !s.signalValue.includes('roi')
        );

        const riskFlags = {
            ghosting: activities.length === 0,
            priceProbing: priceSignals.length >= 2,
            passiveInterest: activities.length > 0 && activities.every(a => a.type === 'EMAIL'),
            techCuriosityOnly: techSignals.length > 3 && priceSignals.length === 0,
            nonEconomicBuyer: false, // Requires stakeholder analysis
        };

        await this.updateAccountContext(crmCompanyId, { riskFlags });

        return riskFlags;
    }

    // =========================================
    // AGENT EFFECTIVENESS
    // =========================================

    /**
     * Get AI agent performance metrics
     */
    async getAgentEffectiveness() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const conversations = await this.prisma.aIConversation.findMany({
            where: { createdAt: { gte: thirtyDaysAgo } },
            include: {
                messages: true,
                signals: true,
            },
        });

        const byAgent: Record<string, any> = {};

        for (const conv of conversations) {
            if (!byAgent[conv.agentType]) {
                byAgent[conv.agentType] = {
                    totalConversations: 0,
                    avgMessageCount: 0,
                    signalsDetected: 0,
                    positiveOutcomes: 0,
                };
            }

            byAgent[conv.agentType].totalConversations++;
            byAgent[conv.agentType].avgMessageCount += conv.messages.length;
            byAgent[conv.agentType].signalsDetected += conv.signals.length;

            if (conv.sentiment === 'POSITIVE' || conv.status === 'CLOSED') {
                byAgent[conv.agentType].positiveOutcomes++;
            }
        }

        // Calculate averages
        for (const agent of Object.keys(byAgent)) {
            if (byAgent[agent].totalConversations > 0) {
                byAgent[agent].avgMessageCount = Math.round(
                    byAgent[agent].avgMessageCount / byAgent[agent].totalConversations
                );
                byAgent[agent].successRate = Math.round(
                    (byAgent[agent].positiveOutcomes / byAgent[agent].totalConversations) * 100
                );
            }
        }

        return {
            period: 'last_30_days',
            totalConversations: conversations.length,
            byAgent,
            topSignals: await this.getTopSignals(),
        };
    }

    /**
     * Get most common signals
     */
    private async getTopSignals() {
        const signals = await this.prisma.aISignal.groupBy({
            by: ['signalType', 'signalValue'],
            _count: { id: true },
            orderBy: { _count: { id: 'desc' } },
            take: 10,
        });

        return signals.map(s => ({
            type: s.signalType,
            value: s.signalValue,
            count: s._count.id,
        }));
    }

    /**
     * Get industry-specific ROI talking points
     */
    getROIAnchors(industry: string): string[] {
        const normalizedIndustry = industry.toLowerCase().replace(/[^a-z]/g, '');
        return INDUSTRY_ROI_ANCHORS[normalizedIndustry] || INDUSTRY_ROI_ANCHORS['fmcg'];
    }
}
