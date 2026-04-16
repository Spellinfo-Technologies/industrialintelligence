import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUUID, IsEnum, IsDateString, Min } from 'class-validator';

export enum StageType {
    CORRUGATION = 'corrugation',
    CUTTING = 'cutting',
    PRINTING = 'printing',
    PASTING = 'pasting',
    LAMINATION = 'lamination',
    CREASING = 'creasing',
    PUNCHING = 'punching',
    SLOTTING = 'slotting',
    STITCHING = 'stitching',
    FINISH = 'finish',
}

export enum StageStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    SKIPPED = 'skipped',
}

export class CreateStageDto {
    @ApiProperty({ enum: StageType })
    @IsEnum(StageType)
    stageType: StageType;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    machineId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    operatorId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    operatorName?: string;
}

export class UpdateStageDto {
    @ApiPropertyOptional({ enum: StageStatus })
    @IsOptional()
    @IsEnum(StageStatus)
    status?: StageStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    inputQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    outputQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    rejectedQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    wastage?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    machineId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    operatorName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    duration?: number; // Minutes

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    glueUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    inkUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    wireUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shift?: string; // A, B, C

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class CompleteStageDto {
    @ApiProperty()
    @IsNumber()
    @Min(0)
    outputQty: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    rejectedQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    wastage?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    duration?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    glueUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    inkUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    wireUsed?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}
