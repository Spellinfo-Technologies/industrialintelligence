import { IsEmail, IsString, MinLength, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ example: 'ACME', description: 'Company code' })
    @IsString()
    companyCode: string;
}

export class RegisterDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ example: 'John Doe' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'ACME Corp', description: 'Company name' })
    @IsString()
    companyName: string;

    @ApiProperty({ example: 'ACME', description: 'Company code (auto-generated if not provided)' })
    @IsOptional()
    @IsString()
    companyCode?: string;

    @ApiProperty({
        example: 'CORRUGATION',
        description: 'Industry code',
        enum: ['CORRUGATION', 'PRINTING', 'FOOD_BEV', 'PHARMA', 'MED_DEVICES', 'CHEMICALS',
            'TEXTILES', 'AUTOMOTIVE', 'ELECTRONICS', 'HEAVY_IND', 'CNC_TOOLING', 'GEN_MFG',
            'LOGISTICS', 'OEM', 'RECYCLING', 'GREEN_MFG']
    })
    @IsString()
    industryCode: string;

    @ApiPropertyOptional({ example: 'Head Office', description: 'First branch name' })
    @IsOptional()
    @IsString()
    branchName?: string;

    @ApiPropertyOptional({ example: 'admin', enum: ['admin', 'manager', 'user'] })
    @IsOptional()
    @IsIn(['admin', 'manager', 'user'])
    role?: string;
}

export class AuthResponseDto {
    @ApiProperty()
    accessToken: string;

    @ApiProperty()
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
        companyId: string;
        branchId: string;
        company?: {
            id: string;
            name: string;
            code: string;
            industry?: {
                id: string;
                name: string;
                code: string;
            };
        };
    };
}
