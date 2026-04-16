import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import {
    CreateIndustryDto, UpdateIndustryDto,
    CreateCompanyDto, UpdateCompanyDto,
    CreateBranchDto, UpdateBranchDto,
} from './dto/admin.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
    constructor(private adminService: AdminService) { }

    // ============ OVERVIEW ============

    @Get('stats')
    @ApiOperation({ summary: 'Get platform overview statistics' })
    async getStats() {
        return this.adminService.getOverviewStats();
    }

    // ============ INDUSTRIES ============

    @Get('industries')
    @ApiOperation({ summary: 'List all industries' })
    async getAllIndustries() {
        return this.adminService.getAllIndustries();
    }

    @Get('industries/:id')
    @ApiOperation({ summary: 'Get industry by ID with companies' })
    async getIndustry(@Param('id') id: string) {
        return this.adminService.getIndustry(id);
    }

    @Post('industries')
    @ApiOperation({ summary: 'Create new industry' })
    async createIndustry(@Body() dto: CreateIndustryDto) {
        return this.adminService.createIndustry(dto);
    }

    @Put('industries/:id')
    @ApiOperation({ summary: 'Update industry' })
    async updateIndustry(@Param('id') id: string, @Body() dto: UpdateIndustryDto) {
        return this.adminService.updateIndustry(id, dto);
    }

    @Delete('industries/:id')
    @ApiOperation({ summary: 'Delete industry' })
    async deleteIndustry(@Param('id') id: string) {
        return this.adminService.deleteIndustry(id);
    }

    // ============ COMPANIES ============

    @Get('companies')
    @ApiOperation({ summary: 'List all companies' })
    @ApiQuery({ name: 'industryId', required: false })
    async getAllCompanies(@Query('industryId') industryId?: string) {
        return this.adminService.getAllCompanies(industryId);
    }

    @Get('companies/:id')
    @ApiOperation({ summary: 'Get company by ID with branches' })
    async getCompany(@Param('id') id: string) {
        return this.adminService.getCompany(id);
    }

    @Post('companies')
    @ApiOperation({ summary: 'Create new company (auto-creates head office branch)' })
    async createCompany(@Body() dto: CreateCompanyDto) {
        return this.adminService.createCompany(dto);
    }

    @Put('companies/:id')
    @ApiOperation({ summary: 'Update company' })
    async updateCompany(@Param('id') id: string, @Body() dto: UpdateCompanyDto) {
        return this.adminService.updateCompany(id, dto);
    }

    @Delete('companies/:id')
    @ApiOperation({ summary: 'Delete company' })
    async deleteCompany(@Param('id') id: string) {
        return this.adminService.deleteCompany(id);
    }

    // ============ BRANCHES ============

    @Get('branches')
    @ApiOperation({ summary: 'List all branches' })
    @ApiQuery({ name: 'companyId', required: false })
    async getAllBranches(@Query('companyId') companyId?: string) {
        return this.adminService.getAllBranches(companyId);
    }

    @Get('branches/:id')
    @ApiOperation({ summary: 'Get branch by ID' })
    async getBranch(@Param('id') id: string) {
        return this.adminService.getBranch(id);
    }

    @Post('branches')
    @ApiOperation({ summary: 'Create new branch' })
    async createBranch(@Body() dto: CreateBranchDto) {
        return this.adminService.createBranch(dto);
    }

    @Put('branches/:id')
    @ApiOperation({ summary: 'Update branch' })
    async updateBranch(@Param('id') id: string, @Body() dto: UpdateBranchDto) {
        return this.adminService.updateBranch(id, dto);
    }

    @Delete('branches/:id')
    @ApiOperation({ summary: 'Delete branch' })
    async deleteBranch(@Param('id') id: string) {
        return this.adminService.deleteBranch(id);
    }
}
