import { IsNumber, IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * Profit Simulator DTOs
 * What-if analysis for manufacturing decisions
 */

export class CostInputDto {
    @ApiProperty({ description: 'Raw material cost per unit' })
    @IsNumber()
    materialCost: number;

    @ApiProperty({ description: 'Labor cost per unit' })
    @IsNumber()
    laborCost: number;

    @ApiProperty({ description: 'Overhead cost per unit' })
    @IsNumber()
    overheadCost: number;

    @ApiPropertyOptional({ description: 'Energy cost per unit' })
    @IsNumber()
    @IsOptional()
    energyCost?: number;

    @ApiPropertyOptional({ description: 'Logistics cost per unit' })
    @IsNumber()
    @IsOptional()
    logisticsCost?: number;
}

export class ProductionInputDto {
    @ApiProperty({ description: 'Target production quantity' })
    @IsNumber()
    targetQuantity: number;

    @ApiProperty({ description: 'Current production rate (units/hour)' })
    @IsNumber()
    productionRate: number;

    @ApiPropertyOptional({ description: 'Expected yield percentage' })
    @IsNumber()
    @IsOptional()
    yieldPercent?: number = 95;

    @ApiPropertyOptional({ description: 'Expected rejection percentage' })
    @IsNumber()
    @IsOptional()
    rejectionPercent?: number = 3;

    @ApiPropertyOptional({ description: 'Machine availability percentage' })
    @IsNumber()
    @IsOptional()
    availability?: number = 85;
}

export class PricingInputDto {
    @ApiProperty({ description: 'Selling price per unit' })
    @IsNumber()
    sellingPrice: number;

    @ApiPropertyOptional({ description: 'Volume discount percentage' })
    @IsNumber()
    @IsOptional()
    discountPercent?: number = 0;

    @ApiPropertyOptional({ description: 'Payment terms discount' })
    @IsNumber()
    @IsOptional()
    paymentDiscount?: number = 0;
}

export class SimulationScenarioDto {
    @ApiProperty({ description: 'Scenario name' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Cost inputs' })
    @ValidateNested()
    @Type(() => CostInputDto)
    costs: CostInputDto;

    @ApiProperty({ description: 'Production inputs' })
    @ValidateNested()
    @Type(() => ProductionInputDto)
    production: ProductionInputDto;

    @ApiProperty({ description: 'Pricing inputs' })
    @ValidateNested()
    @Type(() => PricingInputDto)
    pricing: PricingInputDto;
}

export class SimulationResultDto {
    scenarioName: string;

    // Volume metrics
    grossQuantity: number;
    goodQuantity: number;
    rejectedQuantity: number;

    // Cost breakdown
    totalMaterialCost: number;
    totalLaborCost: number;
    totalOverheadCost: number;
    totalEnergyCost: number;
    totalLogisticsCost: number;
    totalCost: number;
    costPerUnit: number;

    // Revenue metrics
    grossRevenue: number;
    discounts: number;
    netRevenue: number;
    revenuePerUnit: number;

    // Profit metrics
    grossProfit: number;
    grossMarginPercent: number;
    contributionMargin: number;
    contributionMarginPercent: number;

    // Efficiency metrics
    breakEvenQuantity: number;
    breakEvenRevenue: number;
    productionHours: number;

    // Decision indicators
    profitStatus: 'profitable' | 'break_even' | 'loss';
    marginHealth: 'excellent' | 'good' | 'warning' | 'critical';
    recommendations: string[];
}

export class CompareSimulationsDto {
    @ApiProperty({ description: 'Scenarios to compare' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SimulationScenarioDto)
    scenarios: SimulationScenarioDto[];
}

export class ComparisonResultDto {
    scenarios: SimulationResultDto[];
    bestScenario: string;
    profitDifference: number;
    marginDifference: number;
    recommendation: string;
}
