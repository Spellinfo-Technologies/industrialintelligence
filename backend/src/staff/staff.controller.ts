import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto, StaffResponseDto } from './dto/staff.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('staff')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('staff')
export class StaffController {
    constructor(private staffService: StaffService) { }

    @Get()
    @ApiOperation({ summary: 'List all staff members' })
    @ApiResponse({ status: 200, type: [StaffResponseDto] })
    async findAll(@Request() req: any) {
        return this.staffService.findAll(req.user.branchId);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get staff dashboard statistics' })
    async getStats(@Request() req: any) {
        return this.staffService.getDashboardStats(req.user.branchId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get staff member by ID' })
    @ApiResponse({ status: 200, type: StaffResponseDto })
    async findOne(@Request() req: any, @Param('id') id: string) {
        return this.staffService.findOne(req.user.branchId, id);
    }

    @Post()
    @ApiOperation({ summary: 'Create new staff member' })
    @ApiResponse({ status: 201, type: StaffResponseDto })
    async create(@Request() req: any, @Body() dto: CreateStaffDto) {
        return this.staffService.create(req.user.branchId, dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update staff member' })
    @ApiResponse({ status: 200, type: StaffResponseDto })
    async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateStaffDto) {
        return this.staffService.update(req.user.branchId, id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete staff member' })
    async remove(@Request() req: any, @Param('id') id: string) {
        return this.staffService.remove(req.user.branchId, id);
    }
}
