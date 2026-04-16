import {
    Controller,
    Post,
    Get,
    Patch,
    Param,
    Body,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AIAgentService } from './ai-agent.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';
import { AgentType, Channel, Language } from './personas.config';

class StartConversationDto {
    agentType: AgentType;
    channel: Channel;
    websiteLeadId?: string;
    crmCompanyId?: string;
    contactId?: string;
    language?: Language;
}

class SendMessageDto {
    content: string;
    language?: Language;
}

class UpdateAccountContextDto {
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
}

/**
 * AI Agent Controller
 * 
 * Endpoints for managing AI sales workforce conversations
 * and account intelligence.
 */
@Controller('internal/ai-agent')
@UseGuards(InternalPermissionGuard)
export class AIAgentController {
    constructor(private readonly aiAgentService: AIAgentService) { }

    // =========================================
    // CONVERSATIONS
    // =========================================

    /**
     * Start a new AI conversation
     */
    @Post('conversation/start')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async startConversation(
        @Body() dto: StartConversationDto,
        @Req() req: any,
    ) {
        return this.aiAgentService.startConversation(dto, req.user?.sub);
    }

    /**
     * Send a message in a conversation
     */
    @Post('conversation/:id/message')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async sendMessage(
        @Param('id') id: string,
        @Body() dto: SendMessageDto,
        @Req() req: any,
    ) {
        return this.aiAgentService.sendMessage(id, dto, req.user?.sub);
    }

    /**
     * Get conversation with history
     */
    @Get('conversation/:id')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getConversation(@Param('id') id: string) {
        return this.aiAgentService.getConversation(id);
    }

    /**
     * Close a conversation
     */
    @Patch('conversation/:id/close')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async closeConversation(
        @Param('id') id: string,
        @Body('summary') summary?: string,
    ) {
        return this.aiAgentService.closeConversation(id, summary);
    }

    // =========================================
    // SIGNAL DETECTION
    // =========================================

    /**
     * Analyze text for signals (standalone)
     */
    @Post('signal/detect')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async detectSignals(@Body('content') content: string) {
        return this.aiAgentService.detectSignals(content);
    }

    // =========================================
    // ACCOUNT INTELLIGENCE
    // =========================================

    /**
     * Get account context/intelligence
     */
    @Get('account/:companyId/context')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getAccountContext(@Param('companyId') companyId: string) {
        return this.aiAgentService.getAccountContext(companyId);
    }

    /**
     * Update account context
     */
    @Patch('account/:companyId/context')
    @RequirePermissions(PERMISSIONS.CRM_EDIT)
    async updateAccountContext(
        @Param('companyId') companyId: string,
        @Body() dto: UpdateAccountContextDto,
    ) {
        return this.aiAgentService.updateAccountContext(companyId, dto);
    }

    /**
     * Calculate risk flags for an account
     */
    @Post('account/:companyId/calculate-risk')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async calculateRiskFlags(@Param('companyId') companyId: string) {
        return this.aiAgentService.calculateRiskFlags(companyId);
    }

    // =========================================
    // AGENT EFFECTIVENESS
    // =========================================

    /**
     * Get AI agent performance metrics
     */
    @Get('effectiveness')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getEffectiveness() {
        return this.aiAgentService.getAgentEffectiveness();
    }

    /**
     * Get ROI talking points for industry
     */
    @Get('roi-anchors/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getROIAnchors(@Param('industry') industry: string) {
        return this.aiAgentService.getROIAnchors(industry);
    }
}
