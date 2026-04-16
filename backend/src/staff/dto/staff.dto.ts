import { IsString, IsEmail, IsOptional, IsNumber, IsIn, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateStaffDto {
    @ApiProperty({ example: 'EMP-001' })
    @IsString()
    empId: string;

    @ApiProperty({ example: 'John Doe' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'john@company.com' })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ example: '+91 9876543210' })
    @IsString()
    phone: string;

    @ApiProperty({ example: 'Production' })
    @IsString()
    department: string;

    @ApiProperty({ example: 'Operator' })
    @IsString()
    designation: string;

    @ApiPropertyOptional({ example: 'Main Plant' })
    @IsOptional()
    @IsString()
    branch?: string;

    @ApiProperty({ example: 25000 })
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    salary: number;

    @ApiPropertyOptional({ example: 0 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    advanceBalance?: number;

    @ApiPropertyOptional({ enum: ['active', 'on_leave', 'resigned', 'suspended'] })
    @IsOptional()
    @IsIn(['active', 'on_leave', 'resigned', 'suspended'])
    status?: string;
}

export class UpdateStaffDto extends PartialType(CreateStaffDto) { }

export class StaffResponseDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    empId: string;

    @ApiProperty()
    name: string;

    @ApiPropertyOptional()
    email?: string;

    @ApiProperty()
    phone: string;

    @ApiProperty()
    department: string;

    @ApiProperty()
    designation: string;

    @ApiProperty()
    branch: string;

    @ApiProperty()
    salary: number;

    @ApiProperty()
    advanceBalance: number;

    @ApiProperty()
    status: string;

    @ApiProperty()
    joinDate: Date;

    @ApiProperty()
    createdAt: Date;
}
