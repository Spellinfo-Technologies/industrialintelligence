import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsUUID, IsEnum, IsDateString, Min } from 'class-validator';

export enum ReelStatus {
    AVAILABLE = 'available',
    IN_USE = 'in_use',
    EMPTY = 'empty',
    DAMAGED = 'damaged',
}

export enum ReelShade {
    KRAFT = 'kraft',
    SEMI_KRAFT = 'semi-kraft',
    WHITE = 'white',
    GOLDEN = 'golden',
}

export class CreateReelDto {
    @ApiProperty()
    @IsString()
    reelId: string;

    @ApiProperty({ description: 'GSM (80, 100, 120, 150, etc.)' })
    @IsNumber()
    @Min(40)
    gsm: number;

    @ApiProperty({ description: 'BF (14, 16, 18, 20, 22, etc.)' })
    @IsNumber()
    @Min(10)
    bf: number;

    @ApiProperty({ enum: ReelShade })
    @IsEnum(ReelShade)
    shade: ReelShade;

    @ApiProperty({ description: 'Width in mm (1400, 1600, 1800, etc.)' })
    @IsNumber()
    @Min(500)
    reelSize: number;

    @ApiProperty({ description: 'Initial weight in kg' })
    @IsNumber()
    @Min(0.1)
    weight: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    supplierId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    lotNo?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    poNo?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(0)
    rate?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    location?: string;
}

export class UpdateReelDto extends PartialType(CreateReelDto) {
    @ApiPropertyOptional({ enum: ReelStatus })
    @IsOptional()
    @IsEnum(ReelStatus)
    status?: ReelStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    balanceWeight?: number;
}

export class ReelStockOutDto {
    @ApiProperty()
    @IsNumber()
    @Min(0.1)
    usedWeight: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    batchId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    machineId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    location?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    usedBy?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    remarks?: string;
}

export class ReelQueryDto {
    @ApiPropertyOptional({ enum: ReelStatus })
    @IsOptional()
    @IsEnum(ReelStatus)
    status?: ReelStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    gsm?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    bf?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    shade?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    reelSize?: number;
}
