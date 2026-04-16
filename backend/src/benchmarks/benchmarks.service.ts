import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    BenchmarkMetric,
    BenchmarkScope,
    BenchmarkQueryDto,
    BenchmarkResultDto,
    MultiBenchmarkQueryDto,
    BenchmarkSummaryDto,
    WORLD_CLASS_BENCHMARKS,
} from './dto/benchmark.dto';

@Injectable()
export class BenchmarksService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get benchmark for a single metric
     */
    async getBenchmark(branchId: string, query: BenchmarkQueryDto): Promise<BenchmarkResultDto> {
        const branch = await this.prisma.branch.findUnique({
            where: { id: branchId },
            include: { company: { include: { industry: true } } },
        });

        if (!branch) throw new Error('Branch not found');

        const days = query.days || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get your value
        const yourValue = await this.getMetricValue(branchId, query.metric, startDate);
        const previousValue = await this.getMetricValue(branchId, query.metric,
            new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000), startDate);

        // Get comparison data based on scope
        const comparisonData = await this.getComparisonData(
            branch.companyId,
            branch.company.industryId,
            query.metric,
            query.scope || BenchmarkScope.INDUSTRY,
            startDate,
        );

        // Calculate statistics
        const sortedValues = comparisonData.sort((a, b) => b - a);
        const industryAverage = sortedValues.length > 0
            ? sortedValues.reduce((a, b) => a + b, 0) / sortedValues.length
            : yourValue;
        const industryMedian = sortedValues.length > 0
            ? sortedValues[Math.floor(sortedValues.length / 2)]
            : yourValue;
        const industry25thPercentile = sortedValues.length > 0
            ? sortedValues[Math.floor(sortedValues.length * 0.75)]
            : yourValue;
        const industry75thPercentile = sortedValues.length > 0
            ? sortedValues[Math.floor(sortedValues.length * 0.25)]
            : yourValue;

        // Calculate your percentile
        const belowYou = sortedValues.filter(v => v < yourValue).length;
        const yourPercentile = sortedValues.length > 0
            ? Math.round((belowYou / sortedValues.length) * 100)
            : 50;

        // Calculate rank
        const rank = sortedValues.findIndex(v => v <= yourValue) + 1;
        const totalInGroup = sortedValues.length || 1;
        const rankLabel = this.getRankLabel(rank, totalInGroup);

        // Get world class value
        const worldClassValue = WORLD_CLASS_BENCHMARKS[query.metric];

        // Calculate gaps
        const gapToAverage = yourValue - industryAverage;
        const gapToWorldClass = yourValue - worldClassValue;
        const gapPercent = industryAverage > 0 ? (gapToAverage / industryAverage) * 100 : 0;

        // Determine trend
        let yourTrend: 'improving' | 'declining' | 'stable';
        const changePercent = previousValue > 0 ? ((yourValue - previousValue) / previousValue) * 100 : 0;
        if (changePercent > 2) yourTrend = 'improving';
        else if (changePercent < -2) yourTrend = 'declining';
        else yourTrend = 'stable';

        // Calculate improvement potential
        const improvementPotential = Math.max(0, worldClassValue - yourValue);

        return {
            metric: query.metric,
            metricName: this.getMetricName(query.metric),
            scope: query.scope || BenchmarkScope.INDUSTRY,
            yourValue: Math.round(yourValue * 10) / 10,
            yourTrend,
            yourPercentile,
            industryAverage: Math.round(industryAverage * 10) / 10,
            industryMedian: Math.round(industryMedian * 10) / 10,
            industry25thPercentile: Math.round(industry25thPercentile * 10) / 10,
            industry75thPercentile: Math.round(industry75thPercentile * 10) / 10,
            worldClassValue,
            gapToAverage: Math.round(gapToAverage * 10) / 10,
            gapToWorldClass: Math.round(gapToWorldClass * 10) / 10,
            gapPercent: Math.round(gapPercent * 10) / 10,
            rank,
            totalInGroup,
            rankLabel,
            improvementPotential: Math.round(improvementPotential * 10) / 10,
            estimatedImpact: this.estimateImpact(query.metric, improvementPotential),
            actionableInsight: this.generateInsight(query.metric, yourValue, industryAverage, worldClassValue),
        };
    }

    /**
     * Get benchmarks for multiple metrics
     */
    async getMultiBenchmark(branchId: string, query: MultiBenchmarkQueryDto): Promise<BenchmarkSummaryDto> {
        const benchmarks = await Promise.all(
            query.metrics.map(metric => this.getBenchmark(branchId, {
                metric,
                scope: query.scope,
            }))
        );

        // Calculate overall score (weighted average of percentiles)
        const overallScore = Math.round(
            benchmarks.reduce((sum, b) => sum + b.yourPercentile, 0) / benchmarks.length
        );

        // Find strongest and weakest
        const strongest = benchmarks.reduce((best, b) =>
            b.yourPercentile > best.yourPercentile ? b : best, benchmarks[0]);
        const weakest = benchmarks.reduce((worst, b) =>
            b.yourPercentile < worst.yourPercentile ? b : worst, benchmarks[0]);

        // Find improvement opportunities
        const opportunities = benchmarks
            .filter(b => b.improvementPotential > 0)
            .sort((a, b) => b.improvementPotential - a.improvementPotential)
            .slice(0, 3)
            .map(b => ({
                metric: b.metric,
                currentValue: b.yourValue,
                targetValue: b.worldClassValue,
                impact: b.estimatedImpact,
            }));

        return {
            overallScore,
            overallRank: this.getOverallRank(overallScore),
            strongestMetric: strongest.metric,
            weakestMetric: weakest.metric,
            improvementOpportunities: opportunities,
            benchmarks,
        };
    }

    /**
     * Get metric value for a branch
     */
    private async getMetricValue(
        branchId: string,
        metric: BenchmarkMetric,
        startDate: Date,
        endDate?: Date,
    ): Promise<number> {
        const end = endDate || new Date();

        // Get aggregated snapshot data
        const snapshots = await this.prisma.dailyKpiSnapshot.findMany({
            where: {
                branchId,
                snapshotDate: { gte: startDate, lte: end },
            },
        });

        if (snapshots.length === 0) return 0;

        // Calculate metric based on type
        switch (metric) {
            case BenchmarkMetric.OEE:
                return snapshots.reduce((sum, s) => sum + Number(s.oee), 0) / snapshots.length;
            case BenchmarkMetric.YIELD:
            case BenchmarkMetric.QUALITY_RATE:
                return snapshots.reduce((sum, s) => sum + Number(s.qualityRate), 0) / snapshots.length;
            case BenchmarkMetric.REJECTION_RATE:
                const total = snapshots.reduce((sum, s) => sum + s.producedQty, 0);
                const rejected = snapshots.reduce((sum, s) => sum + s.rejectedQty, 0);
                return total > 0 ? (rejected / total) * 100 : 0;
            case BenchmarkMetric.MACHINE_UPTIME:
                return snapshots.reduce((sum, s) => sum + Number(s.availability), 0) / snapshots.length;
            default:
                return snapshots.reduce((sum, s) => sum + Number(s.performance), 0) / snapshots.length;
        }
    }

    /**
     * Get comparison data based on scope
     */
    private async getComparisonData(
        companyId: string,
        industryId: string,
        metric: BenchmarkMetric,
        scope: BenchmarkScope,
        startDate: Date,
    ): Promise<number[]> {
        let branchIds: string[] = [];

        switch (scope) {
            case BenchmarkScope.BRANCH:
                const companyBranches = await this.prisma.branch.findMany({
                    where: { companyId },
                    select: { id: true },
                });
                branchIds = companyBranches.map(b => b.id);
                break;

            case BenchmarkScope.COMPANY:
            case BenchmarkScope.INDUSTRY:
                const industryBranches = await this.prisma.branch.findMany({
                    where: { company: { industryId } },
                    select: { id: true },
                });
                branchIds = industryBranches.map(b => b.id);
                break;

            case BenchmarkScope.WORLD_CLASS:
                return [WORLD_CLASS_BENCHMARKS[metric]];
        }

        // Get values for all branches
        const values = await Promise.all(
            branchIds.map(id => this.getMetricValue(id, metric, startDate))
        );

        return values.filter(v => v > 0);
    }

    private getMetricName(metric: BenchmarkMetric): string {
        const names: Record<BenchmarkMetric, string> = {
            [BenchmarkMetric.OEE]: 'Overall Equipment Effectiveness',
            [BenchmarkMetric.YIELD]: 'Yield Rate',
            [BenchmarkMetric.QUALITY_RATE]: 'Quality Rate',
            [BenchmarkMetric.ON_TIME_DELIVERY]: 'On-Time Delivery',
            [BenchmarkMetric.COST_PER_UNIT]: 'Cost per Unit',
            [BenchmarkMetric.ENERGY_EFFICIENCY]: 'Energy Efficiency',
            [BenchmarkMetric.REJECTION_RATE]: 'Rejection Rate',
            [BenchmarkMetric.CYCLE_TIME]: 'Cycle Time',
            [BenchmarkMetric.MACHINE_UPTIME]: 'Machine Uptime',
            [BenchmarkMetric.LABOR_PRODUCTIVITY]: 'Labor Productivity',
        };
        return names[metric];
    }

    private getRankLabel(rank: number, total: number): string {
        const percentile = (rank / total) * 100;
        if (percentile <= 10) return 'Top 10%';
        if (percentile <= 25) return 'Top Quartile';
        if (percentile <= 50) return 'Above Median';
        if (percentile <= 75) return 'Below Median';
        return 'Bottom Quartile';
    }

    private getOverallRank(score: number): string {
        if (score >= 90) return 'World Class';
        if (score >= 75) return 'Industry Leader';
        if (score >= 50) return 'Competitive';
        if (score >= 25) return 'Developing';
        return 'Needs Focus';
    }

    private estimateImpact(metric: BenchmarkMetric, improvement: number): string {
        if (improvement <= 0) return 'Already at or above world-class';

        const impactMap: Record<BenchmarkMetric, string> = {
            [BenchmarkMetric.OEE]: `${improvement.toFixed(1)}% OEE improvement = ~${(improvement * 0.1).toFixed(1)}% profit increase`,
            [BenchmarkMetric.YIELD]: `${improvement.toFixed(1)}% yield improvement = ~${(improvement * 0.08).toFixed(1)}% cost reduction`,
            [BenchmarkMetric.QUALITY_RATE]: `${improvement.toFixed(1)}% quality improvement = reduced rework costs`,
            [BenchmarkMetric.ON_TIME_DELIVERY]: `${improvement.toFixed(1)}% delivery improvement = higher customer retention`,
            [BenchmarkMetric.COST_PER_UNIT]: `Cost reduction opportunity identified`,
            [BenchmarkMetric.ENERGY_EFFICIENCY]: `Energy savings of ~${improvement.toFixed(1)} kWh/unit`,
            [BenchmarkMetric.REJECTION_RATE]: `${improvement.toFixed(1)}% reduction = material savings`,
            [BenchmarkMetric.CYCLE_TIME]: `Cycle time reduction = capacity increase`,
            [BenchmarkMetric.MACHINE_UPTIME]: `${improvement.toFixed(1)}% uptime improvement = more output`,
            [BenchmarkMetric.LABOR_PRODUCTIVITY]: `Productivity gains = cost efficiency`,
        };
        return impactMap[metric];
    }

    private generateInsight(
        metric: BenchmarkMetric,
        yourValue: number,
        average: number,
        worldClass: number,
    ): string {
        if (yourValue >= worldClass) {
            return `Excellent! Your ${this.getMetricName(metric)} is at world-class level.`;
        }
        if (yourValue >= average) {
            return `Above average. Close gap to world-class (${worldClass}) for competitive advantage.`;
        }
        return `Below industry average. Focus on improving ${this.getMetricName(metric)} to ${average.toFixed(1)} first.`;
    }
}
