import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsUUID, IsOptional, IsDateString, IsArray, ValidateNested, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum POStatus {
    DRAFT = 'draft',
    SENT = 'sent',
    PARTIAL = 'partial',
    RECEIVED = 'received',
    CANCELLED = 'cancelled',
}

export class POItemDto {
    @ApiProperty()
    @IsUUID()
    materialId: string;

    @ApiProperty()
    @IsNumber()
    @Min(0.01)
    quantity: number;

    @ApiProperty()
    @IsNumber()
    @Min(0)
    rate: number;
}

export class CreatePurchaseOrderDto {
    @ApiProperty()
    @IsString()
    poNo: string;

    @ApiProperty()
    @IsUUID()
    supplierId: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    expectedDate?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;

    @ApiProperty({ type: [POItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => POItemDto)
    items: POItemDto[];
}

export class UpdatePurchaseOrderDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    expectedDate?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;

    @ApiPropertyOptional({ enum: POStatus })
    @IsOptional()
    @IsEnum(POStatus)
    status?: POStatus;
}

export class ReceiveItemDto {
    @ApiProperty()
    @IsUUID()
    itemId: string;

    @ApiProperty()
    @IsNumber()
    @Min(0.01)
    receivedQty: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}
