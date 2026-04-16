import { Controller, Get, Put, Delete, Body, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ThemingService } from './theming.service';
import { CreateThemeDto, ThemeResponseDto } from './dto/theme.dto';

@ApiTags('theming')
@Controller('theming')
export class ThemingController {
    constructor(private readonly themingService: ThemingService) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get company theme' })
    @ApiResponse({ status: 200, type: ThemeResponseDto })
    async getTheme(@Request() req: any): Promise<ThemeResponseDto> {
        return this.themingService.getTheme(req.user.companyId);
    }

    @Put()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update company theme' })
    @ApiResponse({ status: 200, type: ThemeResponseDto })
    async updateTheme(
        @Request() req: any,
        @Body() dto: CreateThemeDto,
    ): Promise<ThemeResponseDto> {
        return this.themingService.upsertTheme(req.user.companyId, dto);
    }

    @Delete()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Reset theme to defaults' })
    @ApiResponse({ status: 204 })
    async resetTheme(@Request() req: any): Promise<void> {
        return this.themingService.resetTheme(req.user.companyId);
    }

    @Get('by-domain')
    @ApiOperation({ summary: 'Get theme by custom domain (public endpoint)' })
    @ApiResponse({ status: 200, type: ThemeResponseDto })
    async getThemeByDomain(@Query('domain') domain: string): Promise<ThemeResponseDto | null> {
        return this.themingService.getThemeByDomain(domain);
    }

    @Get('css')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get theme as CSS variables' })
    @ApiResponse({ status: 200, description: 'CSS content' })
    async getThemeCss(@Request() req: any): Promise<string> {
        const theme = await this.themingService.getTheme(req.user.companyId);
        return this.themingService.generateCssVariables(theme);
    }
}
