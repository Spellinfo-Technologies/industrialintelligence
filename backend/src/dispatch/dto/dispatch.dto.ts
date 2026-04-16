import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, IsDateString, IsArray, IsNumber, IsEnum, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export enum DispatchStatus {
    PENDING = 'pending',
    DISPATCHED = 'dispatched',
    IN_TRANSIT = 'in_transit',
    DELIVERED = 'delivered',
    CANCELLED = 'cancelled',
}

export class DispatchItemDto {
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

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    batchNo?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class CreateDispatchDto {
    @ApiProperty()
    @IsString()
    dcNo: string;

    @ApiProperty()
    @IsUUID()
    customerId: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    invoiceId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    dispatchDate?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    vehicleNo?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    driverName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    driverPhone?: string;

    @ApiPropertyOptional({ default: 'road' })
    @IsOptional()
    @IsString()
    transportMode?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;

    @ApiProperty({ type: [DispatchItemDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => DispatchItemDto)
    items: DispatchItemDto[];
}

export class UpdateDispatchDto extends PartialType(CreateDispatchDto) {
    @ApiPropertyOptional({ enum: DispatchStatus })
    @IsOptional()
    @IsEnum(DispatchStatus)
    status?: DispatchStatus;
}

export class MarkDeliveredDto {
    @ApiProperty()
    @IsString()
    receivedBy: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}
