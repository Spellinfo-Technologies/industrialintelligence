import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CrmService } from './crm.service';
import { CreateLeadDto, UpdateLeadDto } from './dto/crm.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('crm')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('crm')
export class CrmController {
    constructor(private crmService: CrmService) { }

    @Get('leads')
    @ApiOperation({ summary: 'List all leads' })
    @ApiQuery({ name: 'stage', required: false })
    @ApiQuery({ name: 'source', required: false })
    async findAllLeads(
        @Request() req: any,
        @Query('stage') stage?: string,
        @Query('source') source?: string,
    ) {
        return this.crmService.findAllLeads(req.user.branchId, { stage, source });
    }

    @Get('leads/:id')
    @ApiOperation({ summary: 'Get lead by ID' })
    async findOneLead(@Request() req: any, @Param('id') id: string) {
        return this.crmService.findOneLead(req.user.branchId, id);
    }

    @Post('leads')
    @ApiOperation({ summary: 'Create new lead' })
    async createLead(@Request() req: any, @Body() dto: CreateLeadDto) {
        return this.crmService.createLead(req.user.branchId, dto);
    }

    @Put('leads/:id')
    @ApiOperation({ summary: 'Update lead' })
    async updateLead(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateLeadDto) {
        return this.crmService.updateLead(req.user.branchId, id, dto);
    }

    @Delete('leads/:id')
    @ApiOperation({ summary: 'Delete lead' })
    async deleteLead(@Request() req: any, @Param('id') id: string) {
        return this.crmService.deleteLead(req.user.branchId, id);
    }

    @Get('pipeline')
    @ApiOperation({ summary: 'Get pipeline statistics' })
    async getPipelineStats(@Request() req: any) {
        return this.crmService.getPipelineStats(req.user.branchId);
    }
}
