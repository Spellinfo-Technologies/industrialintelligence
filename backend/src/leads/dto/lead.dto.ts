import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateLeadDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsString()
    company: string;

    @IsString()
    industry: string;

    @IsString()
    revenueband: string;

    @IsString()
    pain: string;

    @IsString()
    urgency: string;

    @IsString()
    role: string;

    @IsOptional()
    @IsString()
    source?: string;
}

export class UpdateLeadDto {
    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    notes?: string;

    @IsOptional()
    @IsString()
    assignedTo?: string;

    @IsOptional()
    nextFollowUp?: Date;
}

export class LeadStatsDto {
    total: number;
    byStatus: {
        new: number;
        qualified: number;
        demoScheduled: number;
        proposals: number;
        won: number;
        lost: number;
    };
    averageScore: number;
    conversionRate: number;
}
