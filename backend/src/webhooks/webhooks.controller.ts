import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookDto, WebhookResponseDto } from './dto/webhook.dto';

@ApiTags('webhooks')
@Controller('webhooks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WebhooksController {
    constructor(private readonly webhooksService: WebhooksService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new webhook subscription' })
    @ApiResponse({ status: 201, type: WebhookResponseDto })
    async create(
        @Request() req: any,
        @Body() dto: CreateWebhookDto,
    ): Promise<WebhookResponseDto> {
        return this.webhooksService.create(req.user.branchId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'List all webhooks for branch' })
    @ApiResponse({ status: 200, type: [WebhookResponseDto] })
    async findAll(@Request() req: any): Promise<WebhookResponseDto[]> {
        return this.webhooksService.findAll(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get webhook by ID' })
    @ApiResponse({ status: 200, type: WebhookResponseDto })
    async findOne(
        @Request() req: any,
        @Param('id') id: string,
    ): Promise<WebhookResponseDto> {
        return this.webhooksService.findOne(req.user.branchId, id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update a webhook' })
    @ApiResponse({ status: 200, type: WebhookResponseDto })
    async update(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: Partial<CreateWebhookDto>,
    ): Promise<WebhookResponseDto> {
        return this.webhooksService.update(req.user.branchId, id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a webhook' })
    @ApiResponse({ status: 204 })
    async delete(
        @Request() req: any,
        @Param('id') id: string,
    ): Promise<void> {
        return this.webhooksService.delete(req.user.branchId, id);
    }
}
