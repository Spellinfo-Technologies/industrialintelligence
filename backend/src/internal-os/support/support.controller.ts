import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Req,
} from '@nestjs/common';
import { SupportService } from './support.service';
import { InternalPermissionGuard, RequirePermissions } from '../rbac/permission.guard';
import { PERMISSIONS } from '../rbac/permissions';

@Controller('internal/support')
@UseGuards(InternalPermissionGuard)
export class SupportController {
    constructor(private readonly supportService: SupportService) { }

    @Get('tickets')
    @RequirePermissions(PERMISSIONS.SUPPORT_VIEW)
    async listTickets(
        @Query('status') status?: string,
        @Query('severity') severity?: string,
        @Query('crmCompanyId') crmCompanyId?: string,
        @Query('assignedToId') assignedToId?: string,
        @Query('slaBreach') slaBreach?: string,
    ) {
        return this.supportService.listTickets({
            status,
            severity,
            crmCompanyId,
            assignedToId,
            slaBreach: slaBreach === 'true',
        });
    }

    @Get('tickets/:id')
    @RequirePermissions(PERMISSIONS.SUPPORT_VIEW)
    async getTicket(@Param('id') id: string) {
        return this.supportService.getTicket(id);
    }

    @Post('tickets')
    @RequirePermissions(PERMISSIONS.SUPPORT_CREATE)
    async createTicket(@Body() body: any, @Req() req: any) {
        return this.supportService.createTicket(body, req.user.sub);
    }

    @Patch('tickets/:id')
    @RequirePermissions(PERMISSIONS.SUPPORT_ASSIGN)
    async updateTicket(
        @Param('id') id: string,
        @Body() body: any,
        @Req() req: any,
    ) {
        return this.supportService.updateTicket(id, body, req.user.sub);
    }

    @Patch('tickets/:id/assign')
    @RequirePermissions(PERMISSIONS.SUPPORT_ASSIGN)
    async assignTicket(
        @Param('id') id: string,
        @Body('assignedToId') assignedToId: string,
        @Req() req: any,
    ) {
        return this.supportService.assignTicket(id, assignedToId, req.user.sub);
    }

    @Post('tickets/:id/comments')
    @RequirePermissions(PERMISSIONS.SUPPORT_VIEW)
    async addComment(
        @Param('id') id: string,
        @Body('content') content: string,
        @Body('isInternal') isInternal: boolean,
        @Req() req: any,
    ) {
        return this.supportService.addComment(id, content, req.user.sub, isInternal);
    }

    @Get('metrics')
    @RequirePermissions(PERMISSIONS.ANALYTICS_VIEW)
    async getMetrics(
        @Query('startDate') startDate: string,
        @Query('endDate') endDate: string,
    ) {
        return this.supportService.getMetrics(new Date(startDate), new Date(endDate));
    }
}
