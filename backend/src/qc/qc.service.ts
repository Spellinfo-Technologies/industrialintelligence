import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateQcTestDto, UpdateQcTestDto, CreateQcResultDto, UpdateQcResultDto } from './dto/qc.dto';
import { Decimal } from 'decimal.js';

@Injectable()
export class QcService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    // ============ QC TESTS ============

    async findAllTests(branchId: string) {
        const tests = await this.prisma.qCTest.findMany({
            where: { branchId },
            orderBy: { testCode: 'asc' },
        });
        return tests.map(t => this.transformTest(t));
    }

    async createTest(branchId: string, dto: CreateQcTestDto, userId?: string) {
        const test = await this.prisma.qCTest.create({
            data: {
                branchId,
                testCode: dto.testCode,
                name: dto.name,
                category: dto.category,
                measurementType: dto.measurementType,
                unit: dto.unit,
                minValue: dto.minValue ? new Decimal(dto.minValue) : null,
                maxValue: dto.maxValue ? new Decimal(dto.maxValue) : null,
                tolerance: dto.tolerance ? new Decimal(dto.tolerance) : null,
                isMandatory: dto.isMandatory ?? true,
            },
        });

        // Audit: QC Test created
        await this.audit.logCreate('QcTest', test, { branchId, userId });

        return this.transformTest(test);
    }

    async updateTest(branchId: string, id: string, dto: UpdateQcTestDto, userId?: string) {
        const existing = await this.prisma.qCTest.findFirst({ where: { id, branchId } });
        if (!existing) throw new NotFoundException('Test not found');

        const test = await this.prisma.qCTest.update({
            where: { id },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.category && { category: dto.category }),
                ...(dto.measurementType && { measurementType: dto.measurementType }),
                ...(dto.unit !== undefined && { unit: dto.unit }),
                ...(dto.minValue !== undefined && { minValue: dto.minValue ? new Decimal(dto.minValue) : null }),
                ...(dto.maxValue !== undefined && { maxValue: dto.maxValue ? new Decimal(dto.maxValue) : null }),
                ...(dto.tolerance !== undefined && { tolerance: dto.tolerance ? new Decimal(dto.tolerance) : null }),
                ...(dto.isMandatory !== undefined && { isMandatory: dto.isMandatory }),
            },
        });

        // Audit: QC Test updated
        await this.audit.logUpdate('QcTest', id, existing, dto, { branchId, userId });

        return this.transformTest(test);
    }

    // ============ QC RESULTS ============

    async findAllResults(branchId: string, filters?: { batchId?: string; status?: string }) {
        const results = await this.prisma.qCResult.findMany({
            where: {
                branchId,
                ...(filters?.batchId && { batchId: filters.batchId }),
                ...(filters?.status && { status: filters.status }),
            },
            include: { test: { select: { testCode: true, name: true, category: true } } },
            orderBy: { testedAt: 'desc' },
            take: 100,
        });
        return results.map(r => this.transformResult(r));
    }

    async createResult(branchId: string, dto: CreateQcResultDto, userId?: string) {
        const result = await this.prisma.qCResult.create({
            data: {
                branchId,
                batchId: dto.batchId,
                testId: dto.testId,
                stage: dto.stage,
                measuredValue: dto.measuredValue ? new Decimal(dto.measuredValue) : null,
                unit: dto.unit,
                sampleSize: dto.sampleSize,
                defectsFound: dto.defectsFound || 0,
                status: dto.status,
                inspector: dto.inspector,
                remarks: dto.remarks,
            },
            include: { test: { select: { testCode: true, name: true, category: true } } },
        });

        // Audit: QC Result created
        await this.audit.logCreate('QcResult', result, { branchId, userId });

        // Special audit for failed QC
        if (dto.status === 'failed') {
            await this.audit.log(
                'qc_failed',
                'QcResult',
                `QC failed: ${result.test?.name || dto.testId} - ${dto.defectsFound || 0} defects found`,
                { branchId, userId, modelId: result.id, newValues: { stage: dto.stage, remarks: dto.remarks } }
            );
        }

        return this.transformResult(result);
    }

    async getDashboardStats(branchId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [total, passed, failed, pending] = await Promise.all([
            this.prisma.qCResult.count({ where: { branchId, testedAt: { gte: today } } }),
            this.prisma.qCResult.count({ where: { branchId, status: 'passed', testedAt: { gte: today } } }),
            this.prisma.qCResult.count({ where: { branchId, status: 'failed', testedAt: { gte: today } } }),
            this.prisma.qCResult.count({ where: { branchId, status: 'pending' } }),
        ]);

        return {
            testsToday: total,
            passed,
            failed,
            pending,
            passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : '0',
        };
    }

    private transformTest(test: any) {
        return {
            ...test,
            minValue: test.minValue ? Number(test.minValue) : null,
            maxValue: test.maxValue ? Number(test.maxValue) : null,
            tolerance: test.tolerance ? Number(test.tolerance) : null,
        };
    }

    private transformResult(result: any) {
        return {
            ...result,
            measuredValue: result.measuredValue ? Number(result.measuredValue) : null,
            targetMin: result.targetMin ? Number(result.targetMin) : null,
            targetMax: result.targetMax ? Number(result.targetMax) : null,
        };
    }
}
