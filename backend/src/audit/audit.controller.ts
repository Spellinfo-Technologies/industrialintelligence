import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuditService } from '../common/services/audit.service';

@ApiTags('Audit')
@Controller('audit')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AuditController {
    constructor(private auditService: AuditService) { }

    @Get('logs')
    @Roles('admin', 'manager')
    @UseGuards(RoleGuard)
    @ApiOperation({ summary: 'Get audit logs for the branch (admin/manager only)' })
    @ApiQuery({ name: 'module', required: false, description: 'Filter by module (e.g., Machine, ProductionBatch)' })
    @ApiQuery({ name: 'action', required: false, description: 'Filter by action (e.g., create, update, delete)' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of logs to return (default: 100)' })
    @ApiResponse({ status: 200, description: 'List of audit logs' })
    async getAuditLogs(
        @Query('module') module: string,
        @Query('action') action: string,
        @Query('limit') limit: string,
        @Request() req: any
    ) {
        const branchId = req.user.branchId;
        return this.auditService.getAuditLogs(branchId, {
            module: module || undefined,
            action: action || undefined,
            limit: parseInt(limit) || 100,
        });
    }
}
