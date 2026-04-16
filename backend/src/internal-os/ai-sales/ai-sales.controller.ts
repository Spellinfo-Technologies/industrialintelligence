import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AISalesService } from './ai-sales.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/ai-sales')
@UseGuards(InternalPermissionGuard)
export class AISalesController {
    constructor(private readonly aiSalesService: AISalesService) { }

    // =========================================
    // EMAIL GENERATION
    // =========================================

    @Get('email/outreach/:leadId')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async generateOutreachEmail(
        @Param('leadId') leadId: string,
        @Query('language') language: 'en' | 'hi' | 'ta' = 'en',
    ) {
        return this.aiSalesService.generateOutreachEmail(leadId, language);
    }

    @Get('email/demo-followup/:crmCompanyId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async generateDemoFollowup(
        @Param('crmCompanyId') crmCompanyId: string,
        @Query('proposedDate') proposedDate: string,
        @Query('language') language: 'en' | 'hi' | 'ta' = 'en',
    ) {
        return this.aiSalesService.generateDemoFollowup(crmCompanyId, proposedDate, language);
    }

    // =========================================
    // WHATSAPP GENERATION
    // =========================================

    @Get('whatsapp/outreach/:leadId')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async generateWhatsAppOutreach(
        @Param('leadId') leadId: string,
        @Query('language') language: 'en' | 'hi' | 'ta' = 'en',
    ) {
        const message = await this.aiSalesService.generateWhatsAppOutreach(leadId, language);
        return { message };
    }

    @Get('whatsapp/demo-confirmation/:demoId')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async generateDemoConfirmation(
        @Param('demoId') demoId: string,
        @Query('language') language: 'en' | 'hi' | 'ta' = 'en',
    ) {
        const message = await this.aiSalesService.generateDemoConfirmation(demoId, language);
        return { message };
    }

    // =========================================
    // ROI & TALKING POINTS
    // =========================================

    @Get('roi/:industry')
    @RequirePermissions(PERMISSIONS.CRM_VIEW)
    async getROITalkingPoints(@Param('industry') industry: string) {
        const points = this.aiSalesService.getROITalkingPoints(industry);
        return { industry, talkingPoints: points };
    }

    // =========================================
    // MESSAGE LOGGING
    // =========================================

    @Post('log')
    @RequirePermissions(PERMISSIONS.LEADS_MANAGE)
    async logMessage(
        @Body() body: {
            type: 'EMAIL' | 'WHATSAPP';
            leadId: string;
            templateKey: string;
            language: string;
        },
        @Req() req: any,
    ) {
        await this.aiSalesService.logMessage(
            body.type,
            body.leadId,
            body.templateKey,
            body.language,
            req.user.sub,
        );
        return { success: true };
    }

    // =========================================
    // VALIDATION
    // =========================================

    @Post('validate')
    @RequirePermissions(PERMISSIONS.LEADS_VIEW)
    async validateMessage(@Body('content') content: string) {
        const isValid = this.aiSalesService.validateMessage(content);
        return {
            isValid,
            message: isValid
                ? 'Message content is compliant'
                : 'Message contains forbidden words (pricing, discount, etc.)',
        };
    }
}
