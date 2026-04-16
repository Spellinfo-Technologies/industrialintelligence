import { IsString, IsOptional, IsNumber, IsBoolean, IsIn, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// QC Test DTOs
export class CreateQcTestDto {
    @ApiProperty({ example: 'DIM-001' })
    @IsString()
    testCode: string;

    @ApiProperty({ example: 'Length Measurement' })
    @IsString()
    name: string;

    @ApiProperty({ enum: ['dimensional', 'visual', 'physical', 'functional'] })
    @IsIn(['dimensional', 'visual', 'physical', 'functional'])
    category: string;

    @ApiProperty({ enum: ['numeric', 'pass_fail', 'range'] })
    @IsIn(['numeric', 'pass_fail', 'range'])
    measurementType: string;

    @ApiPropertyOptional({ example: 'mm' })
    @IsOptional()
    @IsString()
    unit?: string;

    @ApiPropertyOptional({ example: 95 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    minValue?: number;

    @ApiPropertyOptional({ example: 105 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    maxValue?: number;

    @ApiPropertyOptional({ example: 2 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    tolerance?: number;

    @ApiPropertyOptional({ default: true })
    @IsOptional()
    @IsBoolean()
    isMandatory?: boolean;
}

export class UpdateQcTestDto extends PartialType(CreateQcTestDto) { }

// QC Result DTOs
export class CreateQcResultDto {
    @ApiProperty({ example: 'BATCH-001' })
    @IsString()
    batchId: string;

    @ApiProperty({ description: 'QC Test ID' })
    @IsString()
    testId: string;

    @ApiProperty({ enum: ['incoming', 'in_process', 'final'] })
    @IsIn(['incoming', 'in_process', 'final'])
    stage: string;

    @ApiPropertyOptional({ example: 100.5 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    measuredValue?: number;

    @ApiPropertyOptional({ example: 'mm' })
    @IsOptional()
    @IsString()
    unit?: string;

    @ApiProperty({ example: 10, default: 1 })
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    sampleSize: number;

    @ApiPropertyOptional({ example: 0 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    defectsFound?: number;

    @ApiProperty({ enum: ['passed', 'failed', 'pending', 'conditional'] })
    @IsIn(['passed', 'failed', 'pending', 'conditional'])
    status: string;

    @ApiProperty({ example: 'John Doe' })
    @IsString()
    inspector: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class UpdateQcResultDto extends PartialType(CreateQcResultDto) { }
