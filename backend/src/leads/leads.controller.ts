import {
    Controller,
    Get,
    Post,
    Patch,
    Param,
    Body,
    Query,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { CreateLeadDto, UpdateLeadDto } from './dto/lead.dto';
import { Public } from '../auth/decorators/public.decorator';

@Controller('leads')
export class LeadsController {
    constructor(private readonly leadsService: LeadsService) { }

    // Public endpoint - no auth required for website form submission
    @Public()
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createLeadDto: CreateLeadDto) {
        const lead = await this.leadsService.create(createLeadDto);
        return {
            success: true,
            message: 'Your request has been received. Our team will contact you within 24 hours.',
            leadId: lead.id,
            score: lead.score,
        };
    }

    // Admin endpoints - require authentication
    @Get()
    async findAll(
        @Query('status') status?: string,
        @Query('industry') industry?: string,
        @Query('minScore') minScore?: string,
    ) {
        return this.leadsService.findAll({
            status,
            industry,
            minScore: minScore ? parseInt(minScore, 10) : undefined,
        });
    }

    @Get('stats')
    async getStats() {
        return this.leadsService.getStats();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.leadsService.findOne(id);
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateLeadDto: UpdateLeadDto) {
        return this.leadsService.update(id, updateLeadDto);
    }

    @Patch(':id/status')
    async updateStatus(
        @Param('id') id: string,
        @Body() body: { status: string; notes?: string },
    ) {
        return this.leadsService.updateStatus(id, body.status, body.notes);
    }
}
