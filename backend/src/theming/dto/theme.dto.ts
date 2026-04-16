import { IsString, IsOptional, IsObject, ValidateNested, IsHexColor } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ThemeColorsDto {
    @ApiProperty({ description: 'Primary brand color' })
    @IsHexColor()
    primary: string;

    @ApiPropertyOptional({ description: 'Secondary brand color' })
    @IsHexColor()
    @IsOptional()
    secondary?: string;

    @ApiPropertyOptional({ description: 'Accent color' })
    @IsHexColor()
    @IsOptional()
    accent?: string;

    @ApiPropertyOptional({ description: 'Background color' })
    @IsHexColor()
    @IsOptional()
    background?: string;

    @ApiPropertyOptional({ description: 'Text color' })
    @IsHexColor()
    @IsOptional()
    text?: string;

    @ApiPropertyOptional({ description: 'Success color' })
    @IsHexColor()
    @IsOptional()
    success?: string;

    @ApiPropertyOptional({ description: 'Warning color' })
    @IsHexColor()
    @IsOptional()
    warning?: string;

    @ApiPropertyOptional({ description: 'Error color' })
    @IsHexColor()
    @IsOptional()
    error?: string;
}

export class CreateThemeDto {
    @ApiPropertyOptional({ description: 'Company logo URL' })
    @IsString()
    @IsOptional()
    logoUrl?: string;

    @ApiPropertyOptional({ description: 'Company favicon URL' })
    @IsString()
    @IsOptional()
    faviconUrl?: string;

    @ApiProperty({ description: 'Theme color palette' })
    @ValidateNested()
    @Type(() => ThemeColorsDto)
    colors: ThemeColorsDto;

    @ApiPropertyOptional({ description: 'Custom CSS overrides' })
    @IsString()
    @IsOptional()
    customCss?: string;

    @ApiPropertyOptional({ description: 'Email template header HTML' })
    @IsString()
    @IsOptional()
    emailHeaderHtml?: string;

    @ApiPropertyOptional({ description: 'Report header HTML' })
    @IsString()
    @IsOptional()
    reportHeaderHtml?: string;

    @ApiPropertyOptional({ description: 'Custom domain for white-label' })
    @IsString()
    @IsOptional()
    customDomain?: string;
}

export class ThemeResponseDto {
    id: string;
    companyId: string;
    logoUrl?: string;
    faviconUrl?: string;
    colors: ThemeColorsDto;
    customCss?: string;
    emailHeaderHtml?: string;
    reportHeaderHtml?: string;
    customDomain?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Default theme for companies without customization
export const DEFAULT_THEME: Omit<ThemeResponseDto, 'id' | 'companyId' | 'createdAt' | 'updatedAt'> = {
    logoUrl: '/assets/logo.svg',
    faviconUrl: '/favicon.ico',
    colors: {
        primary: '#0D0D0D',
        secondary: '#4F46E5',
        accent: '#10B981',
        background: '#FFFFFF',
        text: '#1F2937',
        success: '#22C55E',
        warning: '#F59E0B',
        error: '#EF4444',
    },
    customCss: '',
    emailHeaderHtml: '',
    reportHeaderHtml: '',
};
