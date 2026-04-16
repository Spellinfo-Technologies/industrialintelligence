import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateThemeDto, ThemeResponseDto, DEFAULT_THEME } from './dto/theme.dto';

@Injectable()
export class ThemingService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get theme for a company (returns default if not customized)
     */
    async getTheme(companyId: string): Promise<ThemeResponseDto> {
        const theme = await this.prisma.companyTheme.findUnique({
            where: { companyId },
        });

        if (!theme) {
            return {
                id: 'default',
                companyId,
                ...DEFAULT_THEME,
                createdAt: new Date(),
                updatedAt: new Date(),
            };
        }

        return this.mapToResponse(theme);
    }

    /**
     * Create or update theme for a company
     */
    async upsertTheme(companyId: string, dto: CreateThemeDto): Promise<ThemeResponseDto> {
        const theme = await this.prisma.companyTheme.upsert({
            where: { companyId },
            update: {
                logoUrl: dto.logoUrl,
                faviconUrl: dto.faviconUrl,
                colors: dto.colors as any,
                customCss: dto.customCss,
                emailHeaderHtml: dto.emailHeaderHtml,
                reportHeaderHtml: dto.reportHeaderHtml,
                customDomain: dto.customDomain,
            },
            create: {
                companyId,
                logoUrl: dto.logoUrl,
                faviconUrl: dto.faviconUrl,
                colors: dto.colors as any,
                customCss: dto.customCss,
                emailHeaderHtml: dto.emailHeaderHtml,
                reportHeaderHtml: dto.reportHeaderHtml,
                customDomain: dto.customDomain,
            },
        });

        return this.mapToResponse(theme);
    }

    /**
     * Reset theme to defaults
     */
    async resetTheme(companyId: string): Promise<void> {
        await this.prisma.companyTheme.deleteMany({
            where: { companyId },
        });
    }

    /**
     * Get theme by custom domain (for white-label routing)
     */
    async getThemeByDomain(domain: string): Promise<ThemeResponseDto | null> {
        const theme = await this.prisma.companyTheme.findFirst({
            where: { customDomain: domain },
        });

        if (!theme) {
            return null;
        }

        return this.mapToResponse(theme);
    }

    /**
     * Generate CSS variables from theme
     */
    generateCssVariables(theme: ThemeResponseDto): string {
        const colors = theme.colors;
        return `:root {
  --color-primary: ${colors.primary};
  --color-secondary: ${colors.secondary || colors.primary};
  --color-accent: ${colors.accent || colors.primary};
  --color-background: ${colors.background || '#FFFFFF'};
  --color-text: ${colors.text || '#1F2937'};
  --color-success: ${colors.success || '#22C55E'};
  --color-warning: ${colors.warning || '#F59E0B'};
  --color-error: ${colors.error || '#EF4444'};
}
${theme.customCss || ''}`;
    }

    private mapToResponse(theme: any): ThemeResponseDto {
        return {
            id: theme.id,
            companyId: theme.companyId,
            logoUrl: theme.logoUrl,
            faviconUrl: theme.faviconUrl,
            colors: theme.colors,
            customCss: theme.customCss,
            emailHeaderHtml: theme.emailHeaderHtml,
            reportHeaderHtml: theme.reportHeaderHtml,
            customDomain: theme.customDomain,
            createdAt: theme.createdAt,
            updatedAt: theme.updatedAt,
        };
    }
}
