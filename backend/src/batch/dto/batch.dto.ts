import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUUID, IsDateString, IsEnum, Min } from 'class-validator';

export enum BatchStatus {
    SCHEDULED = 'scheduled',
    IN_PROGRESS = 'in_progress',
    PAUSED = 'paused',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export class CreateBatchDto {
    @ApiProperty()
    @IsString()
    batchNo: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    orderId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    machineId?: string;

    @ApiProperty()
    @IsString()
    productName: string;

    @ApiProperty()
    @IsNumber()
    @Min(1)
    targetQty: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shift?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    operator?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class UpdateBatchDto extends PartialType(CreateBatchDto) {
    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    producedQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    rejectedQty?: number;
}

export class ProductionEntryDto {
    @ApiProperty({ description: 'Quantity produced in this entry' })
    @IsNumber()
    @Min(1)
    quantity: number;

    @ApiPropertyOptional({ description: 'Rejected/defective quantity' })
    @IsOptional()
    @IsNumber()
    @Min(0)
    rejectedQty?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    operator?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class BatchQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsEnum(BatchStatus)
    status?: BatchStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    machineId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    orderId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    dateFrom?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    dateTo?: string;

    @ApiPropertyOptional({ default: 50 })
    @IsOptional()
    @IsNumber()
    limit?: number;
}
