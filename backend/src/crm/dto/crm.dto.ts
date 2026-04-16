import { IsString, IsEmail, IsOptional, IsNumber, IsIn, Min, Max, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateLeadDto {
    @ApiProperty({ example: 'Acme Corp' })
    @IsString()
    companyName: string;

    @ApiProperty({ example: 'John Smith' })
    @IsString()
    contactName: string;

    @ApiPropertyOptional({ example: 'john@acme.com' })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ example: '+91 9876543210' })
    @IsString()
    phone: string;

    @ApiProperty({ enum: ['website', 'referral', 'trade_show', 'cold_call', 'linkedin'] })
    @IsIn(['website', 'referral', 'trade_show', 'cold_call', 'linkedin'])
    source: string;

    @ApiPropertyOptional({ enum: ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'] })
    @IsOptional()
    @IsIn(['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'])
    stage?: string;

    @ApiPropertyOptional({ example: 50000 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    value?: number;

    @ApiPropertyOptional({ example: 50 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    @Max(100)
    probability?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    assignedTo?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    nextFollowup?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}

export class UpdateLeadDto extends PartialType(CreateLeadDto) { }
