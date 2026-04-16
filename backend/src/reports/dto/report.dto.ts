import { IsString, IsOptional, IsArray, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ReportType {
    DAILY_PRODUCTION = 'daily_production',
    WEEKLY_OEE = 'weekly_oee',
    MONTHLY_VARIANCE = 'monthly_variance',
    QUALITY_SUMMARY = 'quality_summary',
    ENERGY_CONSUMPTION = 'energy_consumption',
    EXECUTIVE_DASHBOARD = 'executive_dashboard',
}

export enum ReportFormat {
    PDF = 'pdf',
    JSON = 'json',
}

export class GenerateReportDto {
    @ApiProperty({ enum: ReportType })
    @IsEnum(ReportType)
    type: ReportType;

    @ApiPropertyOptional({ enum: ReportFormat, default: ReportFormat.PDF })
    @IsEnum(ReportFormat)
    @IsOptional()
    format?: ReportFormat = ReportFormat.PDF;

    @ApiProperty({ description: 'Start date for report period' })
    @IsDateString()
    startDate: string;

    @ApiProperty({ description: 'End date for report period' })
    @IsDateString()
    endDate: string;

    @ApiPropertyOptional({ description: 'Specific machine IDs to include' })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    machineIds?: string[];

    @ApiPropertyOptional({ description: 'Include charts in PDF' })
    @IsOptional()
    includeCharts?: boolean = true;
}

export class ReportMetadataDto {
    @ApiProperty()
    id: string;

    @ApiProperty({ enum: ReportType })
    type: ReportType;

    @ApiProperty({ enum: ReportFormat })
    format: ReportFormat;

    @ApiProperty()
    fileName: string;

    @ApiProperty()
    generatedAt: Date;

    @ApiProperty()
    periodStart: Date;

    @ApiProperty()
    periodEnd: Date;

    @ApiPropertyOptional()
    downloadUrl?: string;

    @ApiProperty()
    status: 'pending' | 'generating' | 'completed' | 'failed';
}

export class DailyProductionReportData {
    date: string;
    totalTarget: number;
    totalProduced: number;
    totalRejected: number;
    achievementPercent: number;
    qualityRate: number;
    oee: number;
    machineBreakdown: Array<{
        machineId: string;
        machineName: string;
        target: number;
        produced: number;
        rejected: number;
        efficiency: number;
    }>;
    topIssues: Array<{
        type: string;
        count: number;
        impact: string;
    }>;
}

export class ExecutiveDashboardData {
    period: { start: string; end: string };
    kpis: {
        oee: { current: number; previous: number; change: number };
        quality: { current: number; previous: number; change: number };
        delivery: { current: number; previous: number; change: number };
        costVariance: { current: number; previous: number; change: number };
    };
    productionTrend: Array<{ date: string; value: number }>;
    qualityTrend: Array<{ date: string; value: number }>;
    topAlerts: Array<{ type: string; message: string; severity: string }>;
    recommendations: string[];
}
