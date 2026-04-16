import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';

export enum MaterialCategory {
    PAPER = 'paper',
    CHEMICAL = 'chemical',
    INK = 'ink',
    ADHESIVE = 'adhesive',
    CONSUMABLE = 'consumable',
    PACKAGING = 'packaging',
}

export class CreateMaterialDto {
    @ApiProperty()
    @IsString()
    code: string;

    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty({ enum: MaterialCategory })
    @IsEnum(MaterialCategory)
    category: MaterialCategory;

    @ApiProperty()
    @IsString()
    unit: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    currentStock?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    minStock?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    maxStock?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    reorderPoint?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    location?: string;
}

export class UpdateMaterialDto extends PartialType(CreateMaterialDto) { }

export class StockAdjustmentDto {
    @ApiProperty({ enum: ['in', 'out', 'adjustment'] })
    @IsEnum(['in', 'out', 'adjustment'])
    type: 'in' | 'out' | 'adjustment';

    @ApiProperty()
    @IsNumber()
    quantity: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    reference?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}
