import { IsString, IsOptional, IsEnum, IsNumber, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum BenchmarkMetric {
    OEE = 'oee',
    YIELD = 'yield',
    QUALITY_RATE = 'quality_rate',
    ON_TIME_DELIVERY = 'on_time_delivery',
    COST_PER_UNIT = 'cost_per_unit',
    ENERGY_EFFICIENCY = 'energy_efficiency',
    REJECTION_RATE = 'rejection_rate',
    CYCLE_TIME = 'cycle_time',
    MACHINE_UPTIME = 'machine_uptime',
    LABOR_PRODUCTIVITY = 'labor_productivity',
}

export enum BenchmarkScope {
    BRANCH = 'branch',           // Compare branches within company
    COMPANY = 'company',         // Compare companies within industry
    INDUSTRY = 'industry',       // Compare against industry average
    WORLD_CLASS = 'world_class', // Compare against world-class standards
}

export class BenchmarkQueryDto {
    @ApiProperty({ enum: BenchmarkMetric })
    @IsEnum(BenchmarkMetric)
    metric: BenchmarkMetric;

    @ApiPropertyOptional({ enum: BenchmarkScope, default: BenchmarkScope.INDUSTRY })
    @IsEnum(BenchmarkScope)
    @IsOptional()
    scope?: BenchmarkScope = BenchmarkScope.INDUSTRY;

    @ApiPropertyOptional({ description: 'Number of days to analyze' })
    @IsNumber()
    @IsOptional()
    days?: number = 30;
}

export class BenchmarkResultDto {
    metric: BenchmarkMetric;
    metricName: string;
    scope: BenchmarkScope;

    // Your performance
    yourValue: number;
    yourTrend: 'improving' | 'declining' | 'stable';
    yourPercentile: number;

    // Benchmark values
    industryAverage: number;
    industryMedian: number;
    industry25thPercentile: number;
    industry75thPercentile: number;
    worldClassValue: number;

    // Gap analysis
    gapToAverage: number;
    gapToWorldClass: number;
    gapPercent: number;

    // Ranking
    rank: number;
    totalInGroup: number;
    rankLabel: string; // "Top 10%", "Top Quartile", etc.

    // Recommendations
    improvementPotential: number;
    estimatedImpact: string;
    actionableInsight: string;
}

export class MultiBenchmarkQueryDto {
    @ApiProperty({ enum: BenchmarkMetric, isArray: true })
    @IsArray()
    @IsEnum(BenchmarkMetric, { each: true })
    metrics: BenchmarkMetric[];

    @ApiPropertyOptional({ enum: BenchmarkScope })
    @IsEnum(BenchmarkScope)
    @IsOptional()
    scope?: BenchmarkScope = BenchmarkScope.INDUSTRY;
}

export class BenchmarkSummaryDto {
    overallScore: number;
    overallRank: string;
    strongestMetric: BenchmarkMetric;
    weakestMetric: BenchmarkMetric;
    improvementOpportunities: Array<{
        metric: BenchmarkMetric;
        currentValue: number;
        targetValue: number;
        impact: string;
    }>;
    benchmarks: BenchmarkResultDto[];
}

// World-class benchmark standards by industry
export const WORLD_CLASS_BENCHMARKS: Record<BenchmarkMetric, number> = {
    [BenchmarkMetric.OEE]: 85,
    [BenchmarkMetric.YIELD]: 98,
    [BenchmarkMetric.QUALITY_RATE]: 99.5,
    [BenchmarkMetric.ON_TIME_DELIVERY]: 99,
    [BenchmarkMetric.COST_PER_UNIT]: 0, // Lower is better - contextual
    [BenchmarkMetric.ENERGY_EFFICIENCY]: 0.5, // kWh per unit - lower is better
    [BenchmarkMetric.REJECTION_RATE]: 0.5,
    [BenchmarkMetric.CYCLE_TIME]: 0, // Contextual
    [BenchmarkMetric.MACHINE_UPTIME]: 95,
    [BenchmarkMetric.LABOR_PRODUCTIVITY]: 0, // Contextual
};
