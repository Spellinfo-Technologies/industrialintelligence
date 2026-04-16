import { IsString, IsNumber, IsIn, IsDateString, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class RecordPaymentDto {
    @ApiProperty({ description: 'Invoice ID to pay' })
    @IsString()
    invoiceId: string;

    @ApiProperty({ example: 10000 })
    @IsNumber()
    @Type(() => Number)
    @Min(0.01)
    amount: number;

    @ApiProperty({ enum: ['cash', 'cheque', 'neft', 'upi', 'credit_note'] })
    @IsIn(['cash', 'cheque', 'neft', 'upi', 'credit_note'])
    paymentMode: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    paymentDate?: string;

    @ApiPropertyOptional({ example: 'CHQ123456' })
    @IsOptional()
    @IsString()
    reference?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class CreateCustomerDto {
    @ApiProperty({ example: 'CUST001' })
    @IsString()
    code: string;

    @ApiProperty({ example: 'ABC Industries' })
    @IsString()
    name: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    email?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    gstin?: string;

    @ApiPropertyOptional({ example: 100000 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    creditLimit?: number;

    @ApiPropertyOptional({ example: 30 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    creditDays?: number;
}
