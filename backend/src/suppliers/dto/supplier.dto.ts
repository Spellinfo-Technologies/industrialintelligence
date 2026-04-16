import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class CreateSupplierDto {
    @ApiProperty()
    @IsString()
    code: string;

    @ApiProperty()
    @IsString()
    name: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail()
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

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    pan?: string;

    @ApiPropertyOptional({ default: 30 })
    @IsOptional()
    @IsNumber()
    creditDays?: number;

    @ApiPropertyOptional({ minimum: 1, maximum: 5 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(5)
    rating?: number;
}

export class UpdateSupplierDto extends PartialType(CreateSupplierDto) { }
