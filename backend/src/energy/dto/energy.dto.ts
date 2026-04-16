import { IsString, IsNumber, IsOptional, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEnergyReadingDto {
    @ApiProperty({ description: 'Machine ID' })
    @IsString()
    machineId: string;

    @ApiProperty({ description: 'Energy consumed in kWh' })
    @IsNumber()
    @Min(0)
    kwhConsumed: number;

    @ApiPropertyOptional({ description: 'Reading timestamp' })
    @IsDateString()
    @IsOptional()
    readingTime?: string;

    @ApiPropertyOptional({ description: 'Shift (A, B, C)' })
    @IsString()
    @IsOptional()
    shift?: string;

    @ApiPropertyOptional({ description: 'Units produced during period' })
    @IsNumber()
    @IsOptional()
    unitsProduced?: number;
}

export class EnergyReadingResponseDto {
    id: string;
    machineId: string;
    machineName: string;
    kwhConsumed: number;
    kwhPerUnit: number | null;
    unitsProduced: number | null;
    shift: string | null;
    readingTime: Date;
    createdAt: Date;
}

export class EnergySummaryDto {
    @ApiProperty()
    totalKwh: number;

    @ApiProperty()
    totalUnits: number;

    @ApiProperty()
    avgKwhPerUnit: number;

    @ApiProperty()
    costEstimate: number;

    @ApiProperty()
    byMachine: Array<{
        machineId: string;
        machineName: string;
        totalKwh: number;
        avgKwhPerUnit: number;
    }>;

    @ApiProperty()
    byShift: Record<string, {
        totalKwh: number;
        unitsProduced: number;
        kwhPerUnit: number;
    }>;

    @ApiProperty()
    trend: Array<{
        date: string;
        totalKwh: number;
        kwhPerUnit: number;
    }>;
}

export class EnergyQueryDto {
    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    machineId?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    shift?: string;

    @ApiPropertyOptional()
    @IsDateString()
    @IsOptional()
    startDate?: string;

    @ApiPropertyOptional()
    @IsDateString()
    @IsOptional()
    endDate?: string;
}
