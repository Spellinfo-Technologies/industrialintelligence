import { Injectable } from '@nestjs/common';
import {
    SimulationScenarioDto,
    SimulationResultDto,
    CompareSimulationsDto,
    ComparisonResultDto,
} from './dto/simulator.dto';

@Injectable()
export class ProfitSimulatorService {
    /**
     * Run a single profit simulation scenario
     */
    simulate(scenario: SimulationScenarioDto): SimulationResultDto {
        const { costs, production, pricing } = scenario;

        // Calculate production volumes
        const grossQuantity = production.targetQuantity;
        const yieldRate = (production.yieldPercent || 95) / 100;
        const rejectionRate = (production.rejectionPercent || 3) / 100;
        const goodQuantity = Math.floor(grossQuantity * yieldRate * (1 - rejectionRate));
        const rejectedQuantity = Math.floor(grossQuantity * rejectionRate);

        // Calculate total costs (based on gross quantity - we still consume materials)
        const totalMaterialCost = costs.materialCost * grossQuantity;
        const totalLaborCost = costs.laborCost * grossQuantity;
        const totalOverheadCost = costs.overheadCost * grossQuantity;
        const totalEnergyCost = (costs.energyCost || 0) * grossQuantity;
        const totalLogisticsCost = (costs.logisticsCost || 0) * goodQuantity;

        const totalCost = totalMaterialCost + totalLaborCost + totalOverheadCost + totalEnergyCost + totalLogisticsCost;
        const costPerUnit = goodQuantity > 0 ? totalCost / goodQuantity : 0;

        // Calculate revenue (based on good quantity only)
        const discountRate = (pricing.discountPercent || 0) / 100;
        const paymentDiscountRate = (pricing.paymentDiscount || 0) / 100;
        const effectivePrice = pricing.sellingPrice * (1 - discountRate) * (1 - paymentDiscountRate);

        const grossRevenue = pricing.sellingPrice * goodQuantity;
        const discounts = grossRevenue - (effectivePrice * goodQuantity);
        const netRevenue = effectivePrice * goodQuantity;
        const revenuePerUnit = goodQuantity > 0 ? netRevenue / goodQuantity : 0;

        // Calculate profit metrics
        const grossProfit = netRevenue - totalCost;
        const grossMarginPercent = netRevenue > 0 ? (grossProfit / netRevenue) * 100 : 0;

        // Contribution margin (revenue - variable costs)
        const variableCosts = totalMaterialCost + totalLaborCost + totalEnergyCost;
        const contributionMargin = netRevenue - variableCosts;
        const contributionMarginPercent = netRevenue > 0 ? (contributionMargin / netRevenue) * 100 : 0;

        // Break-even analysis
        const fixedCosts = totalOverheadCost;
        const contributionPerUnit = revenuePerUnit - (costPerUnit - (fixedCosts / goodQuantity));
        const breakEvenQuantity = contributionPerUnit > 0 ? Math.ceil(fixedCosts / contributionPerUnit) : Infinity;
        const breakEvenRevenue = breakEvenQuantity * revenuePerUnit;

        // Production time
        const productionHours = production.productionRate > 0
            ? grossQuantity / production.productionRate / ((production.availability || 85) / 100)
            : 0;

        // Determine status
        let profitStatus: 'profitable' | 'break_even' | 'loss';
        if (grossProfit > 0) profitStatus = 'profitable';
        else if (grossProfit === 0) profitStatus = 'break_even';
        else profitStatus = 'loss';

        let marginHealth: 'excellent' | 'good' | 'warning' | 'critical';
        if (grossMarginPercent >= 25) marginHealth = 'excellent';
        else if (grossMarginPercent >= 15) marginHealth = 'good';
        else if (grossMarginPercent >= 5) marginHealth = 'warning';
        else marginHealth = 'critical';

        // Generate recommendations
        const recommendations: string[] = [];

        if (grossMarginPercent < 15) {
            const priceIncrease = ((costPerUnit / 0.85) - pricing.sellingPrice).toFixed(2);
            recommendations.push(`Consider price increase of ₹${priceIncrease} to achieve 15% margin`);
        }

        if (rejectionRate > 0.05) {
            const savingsIfReduced = (rejectedQuantity * 0.5 * costPerUnit).toFixed(0);
            recommendations.push(`Reducing rejection by 50% saves ₹${savingsIfReduced}`);
        }

        if (production.availability && production.availability < 85) {
            recommendations.push(`Improving availability to 85% increases output by ${Math.round((85 - production.availability) * grossQuantity / 100)} units`);
        }

        if (goodQuantity < breakEvenQuantity) {
            recommendations.push(`Production below break-even. Need ${breakEvenQuantity - goodQuantity} more units to profit`);
        }

        return {
            scenarioName: scenario.name,
            grossQuantity,
            goodQuantity,
            rejectedQuantity,
            totalMaterialCost: Math.round(totalMaterialCost),
            totalLaborCost: Math.round(totalLaborCost),
            totalOverheadCost: Math.round(totalOverheadCost),
            totalEnergyCost: Math.round(totalEnergyCost),
            totalLogisticsCost: Math.round(totalLogisticsCost),
            totalCost: Math.round(totalCost),
            costPerUnit: Math.round(costPerUnit * 100) / 100,
            grossRevenue: Math.round(grossRevenue),
            discounts: Math.round(discounts),
            netRevenue: Math.round(netRevenue),
            revenuePerUnit: Math.round(revenuePerUnit * 100) / 100,
            grossProfit: Math.round(grossProfit),
            grossMarginPercent: Math.round(grossMarginPercent * 10) / 10,
            contributionMargin: Math.round(contributionMargin),
            contributionMarginPercent: Math.round(contributionMarginPercent * 10) / 10,
            breakEvenQuantity,
            breakEvenRevenue: Math.round(breakEvenRevenue),
            productionHours: Math.round(productionHours * 10) / 10,
            profitStatus,
            marginHealth,
            recommendations,
        };
    }

    /**
     * Compare multiple scenarios
     */
    compare(dto: CompareSimulationsDto): ComparisonResultDto {
        const results = dto.scenarios.map(s => this.simulate(s));

        // Find best scenario by gross profit
        let bestScenario = results[0];
        for (const result of results) {
            if (result.grossProfit > bestScenario.grossProfit) {
                bestScenario = result;
            }
        }

        const worstScenario = results.reduce((worst, r) =>
            r.grossProfit < worst.grossProfit ? r : worst, results[0]);

        const profitDifference = bestScenario.grossProfit - worstScenario.grossProfit;
        const marginDifference = bestScenario.grossMarginPercent - worstScenario.grossMarginPercent;

        let recommendation: string;
        if (profitDifference === 0) {
            recommendation = 'All scenarios produce similar profit. Choose based on risk tolerance.';
        } else {
            recommendation = `"${bestScenario.scenarioName}" yields ₹${profitDifference.toLocaleString()} more profit with ${marginDifference.toFixed(1)}% higher margin.`;
        }

        return {
            scenarios: results,
            bestScenario: bestScenario.scenarioName,
            profitDifference,
            marginDifference,
            recommendation,
        };
    }

    /**
     * Quick sensitivity analysis on price
     */
    priceSensitivity(scenario: SimulationScenarioDto, priceRange: number[]): SimulationResultDto[] {
        return priceRange.map(price => {
            const modified = {
                ...scenario,
                pricing: { ...scenario.pricing, sellingPrice: price },
                name: `Price ₹${price}`,
            };
            return this.simulate(modified);
        });
    }

    /**
     * Quick sensitivity analysis on volume
     */
    volumeSensitivity(scenario: SimulationScenarioDto, volumeRange: number[]): SimulationResultDto[] {
        return volumeRange.map(qty => {
            const modified = {
                ...scenario,
                production: { ...scenario.production, targetQuantity: qty },
                name: `Volume ${qty.toLocaleString()}`,
            };
            return this.simulate(modified);
        });
    }
}
