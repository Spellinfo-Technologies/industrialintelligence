import { IsString, IsNumber, IsOptional, IsIn, IsDateString, IsArray, ValidateNested, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ProformaItemDto {
    @ApiProperty({ example: 'Corrugated Box 10x10x5' })
    @IsString()
    partName: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: 100 })
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    quantity: number;

    @ApiProperty({ example: 25.50 })
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    rate: number;
}

export class CreateProformaDto {
    @ApiProperty({ description: 'Customer ID' })
    @IsString()
    customerId: string;

    @ApiPropertyOptional({ description: 'Valid until date', example: '2024-02-15' })
    @IsOptional()
    @IsDateString()
    validUntil?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;

    @ApiPropertyOptional({ type: [ProformaItemDto] })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProformaItemDto)
    items?: ProformaItemDto[];
}

export class UpdateProformaDto extends PartialType(CreateProformaDto) {
    @ApiPropertyOptional({ enum: ['draft', 'sent', 'accepted', 'rejected', 'expired', 'converted'] })
    @IsOptional()
    @IsIn(['draft', 'sent', 'accepted', 'rejected', 'expired', 'converted'])
    status?: string;
}

export class AddItemDto {
    @ApiProperty({ example: 'Corrugated Box 10x10x5' })
    @IsString()
    partName: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: 100 })
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    quantity: number;

    @ApiProperty({ example: 25.50 })
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    rate: number;
}
