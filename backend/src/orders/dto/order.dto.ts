import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUUID, IsDateString, IsEnum, Min } from 'class-validator';

export enum OrderStatus {
    PENDING = 'pending',
    SCHEDULED = 'scheduled',
    IN_PRODUCTION = 'in_production',
    QC_PENDING = 'qc_pending',
    COMPLETED = 'completed',
    DISPATCHED = 'dispatched',
    CANCELLED = 'cancelled',
}

export enum OrderPriority {
    URGENT = 'urgent',
    HIGH = 'high',
    NORMAL = 'normal',
    LOW = 'low',
}

export class CreateOrderDto {
    @ApiProperty()
    @IsString()
    orderNo: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    customerId?: string;

    @ApiProperty()
    @IsString()
    customerName: string;

    @ApiProperty()
    @IsString()
    productName: string;

    @ApiProperty()
    @IsNumber()
    @Min(1)
    quantity: number;

    @ApiPropertyOptional({ default: 'pcs' })
    @IsOptional()
    @IsString()
    unit?: string;

    @ApiProperty()
    @IsDateString()
    dueDate: string;

    @ApiPropertyOptional({ enum: OrderPriority })
    @IsOptional()
    @IsEnum(OrderPriority)
    priority?: OrderPriority;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class UpdateOrderDto extends PartialType(CreateOrderDto) {
    @ApiPropertyOptional({ enum: OrderStatus })
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    progress?: number;
}

export class ScheduleBatchesDto {
    @ApiProperty({ description: 'Number of batches to create' })
    @IsNumber()
    @Min(1)
    batchCount: number;

    @ApiPropertyOptional({ description: 'Machine IDs to assign (rotates if fewer than batchCount)' })
    @IsOptional()
    @IsUUID('all', { each: true })
    machineIds?: string[];

    @ApiPropertyOptional({ description: 'Batch number prefix' })
    @IsOptional()
    @IsString()
    batchPrefix?: string;
}

export class OrderQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEnum(OrderPriority)
    priority?: OrderPriority;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    dueBefore?: string;

    @ApiPropertyOptional({ default: 50 })
    @IsOptional()
    @IsNumber()
    limit?: number;
}
