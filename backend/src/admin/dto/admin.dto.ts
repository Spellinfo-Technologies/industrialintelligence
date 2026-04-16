import { IsString, IsOptional, IsBoolean, IsIn, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

// ============ INDUSTRY ============
export class CreateIndustryDto {
    @ApiProperty({ example: 'Corrugated Packaging' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'CORR' })
    @IsString()
    code: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ example: 'package' })
    @IsOptional()
    @IsString()
    icon?: string;
}

export class UpdateIndustryDto extends PartialType(CreateIndustryDto) {
    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}

// ============ COMPANY ============
export class CreateCompanyDto {
    @ApiProperty({ description: 'Industry ID' })
    @IsString()
    industryId: string;

    @ApiProperty({ example: 'Acme Industries' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'ACME' })
    @IsString()
    code: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    legalName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    gstin?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    pan?: string;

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
    website?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional({ default: 'Maharashtra' })
    @IsOptional()
    @IsString()
    state?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    pincode?: string;
}

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {
    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}

// ============ BRANCH ============
export class CreateBranchDto {
    @ApiProperty({ description: 'Company ID' })
    @IsString()
    companyId: string;

    @ApiProperty({ example: 'Mumbai Plant' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'MUM' })
    @IsString()
    code: string;

    @ApiPropertyOptional({ enum: ['plant', 'warehouse', 'office', 'sales_office'] })
    @IsOptional()
    @IsIn(['plant', 'warehouse', 'office', 'sales_office'])
    type?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    address?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    city?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    state?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    pincode?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    gstin?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isHeadOffice?: boolean;
}

export class UpdateBranchDto extends PartialType(CreateBranchDto) {
    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
