import { IsString, IsNumber, IsOptional, IsDateString, IsEnum, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum VarianceType {
    MATERIAL = 'material',
    LABOR = 'labor',
    OVERHEAD = 'overhead',
    SCRAP = 'scrap',
    ENERGY = 'energy',
    QUALITY = 'quality',
}

export enum VarianceCategory {
    FAVORABLE = 'favorable',
    UNFAVORABLE = 'unfavorable',
    NEUTRAL = 'neutral',
}

export class CreateVarianceDto {
    @ApiProperty({ description: 'Production batch ID' })
    @IsString()
    batchId: string;

    @ApiProperty({ enum: VarianceType, description: 'Type of variance' })
    @IsEnum(VarianceType)
    type: VarianceType;

    @ApiProperty({ description: 'Standard/budgeted cost' })
    @IsNumber()
    @Min(0)
    standardCost: number;

    @ApiProperty({ description: 'Actual cost incurred' })
    @IsNumber()
    @Min(0)
    actualCost: number;

    @ApiPropertyOptional({ description: 'Standard quantity' })
    @IsNumber()
    @IsOptional()
    standardQty?: number;

    @ApiPropertyOptional({ description: 'Actual quantity used' })
    @IsNumber()
    @IsOptional()
    actualQty?: number;

    @ApiPropertyOptional({ description: 'Unit of measurement' })
    @IsString()
    @IsOptional()
    unit?: string;

    @ApiPropertyOptional({ description: 'Notes or explanation' })
    @IsString()
    @IsOptional()
    notes?: string;
}

export class VarianceResponseDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    batchId: string;

    @ApiProperty({ enum: VarianceType })
    type: VarianceType;

    @ApiProperty()
    standardCost: number;

    @ApiProperty()
    actualCost: number;

    @ApiProperty({ description: 'Variance amount (actual - standard)' })
    varianceAmount: number;

    @ApiProperty({ description: 'Variance percentage' })
    variancePercent: number;

    @ApiProperty({ enum: VarianceCategory })
    category: VarianceCategory;

    @ApiPropertyOptional()
    standardQty?: number;

    @ApiPropertyOptional()
    actualQty?: number;

    @ApiPropertyOptional()
    unit?: string;

    @ApiPropertyOptional()
    notes?: string;

    @ApiProperty()
    createdAt: Date;
}

export class VarianceSummaryDto {
    @ApiProperty({ description: 'Total favorable variance' })
    totalFavorable: number;

    @ApiProperty({ description: 'Total unfavorable variance' })
    totalUnfavorable: number;

    @ApiProperty({ description: 'Net variance' })
    netVariance: number;

    @ApiProperty({ description: 'Variance by type breakdown' })
    byType: Record<VarianceType, {
        total: number;
        count: number;
        avgPercent: number;
    }>;

    @ApiProperty({ description: 'Top variance items' })
    topVariances: VarianceResponseDto[];
}

export class VarianceQueryDto {
    @ApiPropertyOptional({ description: 'Filter by variance type' })
    @IsEnum(VarianceType)
    @IsOptional()
    type?: VarianceType;

    @ApiPropertyOptional({ description: 'Filter by category' })
    @IsEnum(VarianceCategory)
    @IsOptional()
    category?: VarianceCategory;

    @ApiPropertyOptional({ description: 'Start date' })
    @IsDateString()
    @IsOptional()
    startDate?: string;

    @ApiPropertyOptional({ description: 'End date' })
    @IsDateString()
    @IsOptional()
    endDate?: string;

    @ApiPropertyOptional({ description: 'Minimum variance amount' })
    @IsNumber()
    @IsOptional()
    minAmount?: number;
}
