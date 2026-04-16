import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/services/audit.service';
import { CreateStageDto, UpdateStageDto, CompleteStageDto, StageType, StageStatus } from './dto/stage.dto';
import { Decimal } from 'decimal.js';

// Standard 10-stage flow for corrugated packaging
const STAGE_ORDER: StageType[] = [
    StageType.CORRUGATION,
    StageType.CUTTING,
    StageType.PRINTING,
    StageType.PASTING,
    StageType.LAMINATION,
    StageType.CREASING,
    StageType.PUNCHING,
    StageType.SLOTTING,
    StageType.STITCHING,
    StageType.FINISH,
];

@Injectable()
export class ProductionStageService {
    constructor(
        private prisma: PrismaService,
        private audit: AuditService,
    ) { }

    async findByBatch(batchId: string) {
        const stages = await this.prisma.productionStage.findMany({
            where: { batchId },
            include: {
                machine: { select: { code: true, name: true } },
            },
            orderBy: { createdAt: 'asc' },
        });

        // Sort by stage order
        return stages.sort((a, b) => {
            const aIdx = STAGE_ORDER.indexOf(a.stageType as StageType);
            const bIdx = STAGE_ORDER.indexOf(b.stageType as StageType);
            return aIdx - bIdx;
        }).map(s => this.transform(s));
    }

    async findOne(stageId: string) {
        const stage = await this.prisma.productionStage.findUnique({
            where: { id: stageId },
            include: {
                batch: { select: { batchNo: true, productName: true, targetQty: true, branchId: true } },
                machine: { select: { code: true, name: true } },
            },
        });
        if (!stage) throw new NotFoundException('Stage not found');
        return this.transform(stage);
    }

    async initializeStages(batchId: string, branchId: string, requiredStages?: StageType[], userId?: string) {
        const batch = await this.prisma.productionBatch.findUnique({ where: { id: batchId } });
        if (!batch) throw new NotFoundException('Batch not found');

        // Use all 10 stages or only required ones
        const stagesToCreate = requiredStages || STAGE_ORDER;

        const stages = await this.prisma.$transaction(
            stagesToCreate.map((stageType, idx) =>
                this.prisma.productionStage.create({
                    data: {
                        batchId,
                        stageType,
                        inputQty: idx === 0 ? batch.targetQty : 0, // First stage gets target qty
                        status: idx === 0 ? StageStatus.PENDING : StageStatus.PENDING,
                    },
                })
            )
        );

        await this.audit.log('init_stages', 'ProductionBatch',
            `Initialized ${stagesToCreate.length} production stages for batch`,
            { branchId, userId, modelId: batchId }
        );

        return stages;
    }

    async startStage(stageId: string, dto: CreateStageDto, userId?: string) {
        const stage = await this.findOne(stageId);

        if (stage.status !== StageStatus.PENDING) {
            throw new BadRequestException('Stage is not in pending status');
        }

        const updated = await this.prisma.productionStage.update({
            where: { id: stageId },
            data: {
                status: StageStatus.IN_PROGRESS,
                machineId: dto.machineId,
                operatorId: dto.operatorId,
                operatorName: dto.operatorName,
                startTime: new Date(),
            },
        });

        // Update machine status
        if (dto.machineId) {
            await this.prisma.machine.update({
                where: { id: dto.machineId },
                data: {
                    status: 'running',
                    currentProduct: (stage.batch as any)?.productName || 'Unknown',
                    lastHeartbeat: new Date(),
                    heartbeatStatus: 'online',
                },
            });
        }

        await this.audit.log('start', 'ProductionStage',
            `Started ${stage.stageType} stage`,
            { branchId: (stage.batch as any)?.branchId, userId, modelId: stageId }
        );

        return this.transform(updated);
    }

    async completeStage(stageId: string, dto: CompleteStageDto, userId?: string) {
        const stage = await this.findOne(stageId);

        if (stage.status !== StageStatus.IN_PROGRESS) {
            throw new BadRequestException('Stage is not in progress');
        }

        const endTime = new Date();
        const duration = dto.duration || (stage.startTime
            ? Math.round((endTime.getTime() - new Date(stage.startTime).getTime()) / 60000)
            : 0);

        const updated = await this.prisma.productionStage.update({
            where: { id: stageId },
            data: {
                status: StageStatus.COMPLETED,
                outputQty: dto.outputQty,
                rejectedQty: dto.rejectedQty || 0,
                wastage: dto.wastage ? new Decimal(dto.wastage) : undefined,
                endTime,
                duration,
                glueUsed: dto.glueUsed ? new Decimal(dto.glueUsed) : undefined,
                inkUsed: dto.inkUsed ? new Decimal(dto.inkUsed) : undefined,
                wireUsed: dto.wireUsed ? new Decimal(dto.wireUsed) : undefined,
                remarks: dto.remarks,
            },
        });

        // Update next stage input qty if exists
        const currentIdx = STAGE_ORDER.indexOf(stage.stageType as StageType);
        if (currentIdx >= 0 && currentIdx < STAGE_ORDER.length - 1) {
            const nextStageType = STAGE_ORDER[currentIdx + 1];
            await this.prisma.productionStage.updateMany({
                where: {
                    batchId: stage.batchId,
                    stageType: nextStageType,
                },
                data: {
                    inputQty: dto.outputQty,
                },
            });
        }

        // Update batch produced qty if this is the last stage
        if (stage.stageType === StageType.FINISH) {
            await this.prisma.productionBatch.update({
                where: { id: stage.batchId },
                data: {
                    producedQty: dto.outputQty,
                    rejectedQty: { increment: dto.rejectedQty || 0 },
                    status: 'completed',
                    endTime,
                },
            });
        }

        // Update batch progress
        await this.updateBatchProgress(stage.batchId);

        // Reset machine status
        if (stage.machineId) {
            await this.prisma.machine.update({
                where: { id: stage.machineId },
                data: {
                    status: 'idle',
                    currentProduct: null,
                    lastHeartbeat: new Date(),
                },
            });
        }

        await this.audit.log('complete', 'ProductionStage',
            `Completed ${stage.stageType}: output=${dto.outputQty}, rejected=${dto.rejectedQty || 0}`,
            { branchId: (stage.batch as any)?.branchId, userId, modelId: stageId, newValues: dto }
        );

        return this.transform(updated);
    }

    async updateStage(stageId: string, dto: UpdateStageDto, userId?: string) {
        const stage = await this.findOne(stageId);

        const updated = await this.prisma.productionStage.update({
            where: { id: stageId },
            data: {
                ...(dto.status && { status: dto.status }),
                ...(dto.inputQty !== undefined && { inputQty: dto.inputQty }),
                ...(dto.outputQty !== undefined && { outputQty: dto.outputQty }),
                ...(dto.rejectedQty !== undefined && { rejectedQty: dto.rejectedQty }),
                ...(dto.wastage !== undefined && { wastage: new Decimal(dto.wastage) }),
                ...(dto.machineId && { machineId: dto.machineId }),
                ...(dto.operatorName && { operatorName: dto.operatorName }),
                ...(dto.duration !== undefined && { duration: dto.duration }),
                ...(dto.glueUsed !== undefined && { glueUsed: new Decimal(dto.glueUsed) }),
                ...(dto.inkUsed !== undefined && { inkUsed: new Decimal(dto.inkUsed) }),
                ...(dto.wireUsed !== undefined && { wireUsed: new Decimal(dto.wireUsed) }),
                ...(dto.shift && { shift: dto.shift }),
                ...(dto.remarks !== undefined && { remarks: dto.remarks }),
            },
        });

        await this.audit.logUpdate('ProductionStage', stageId, stage, dto, { branchId: (stage.batch as any)?.branchId, userId });
        return this.transform(updated);
    }

    async skipStage(stageId: string, reason: string, userId?: string) {
        const stage = await this.findOne(stageId);

        if (stage.status === StageStatus.COMPLETED) {
            throw new BadRequestException('Cannot skip completed stage');
        }

        const updated = await this.prisma.productionStage.update({
            where: { id: stageId },
            data: {
                status: StageStatus.SKIPPED,
                remarks: reason,
            },
        });

        // Pass input qty to next stage
        const currentIdx = STAGE_ORDER.indexOf(stage.stageType as StageType);
        if (currentIdx >= 0 && currentIdx < STAGE_ORDER.length - 1) {
            const nextStageType = STAGE_ORDER[currentIdx + 1];
            await this.prisma.productionStage.updateMany({
                where: { batchId: stage.batchId, stageType: nextStageType },
                data: { inputQty: stage.inputQty },
            });
        }

        await this.updateBatchProgress(stage.batchId);

        await this.audit.log('skip', 'ProductionStage',
            `Skipped ${stage.stageType}: ${reason}`,
            { branchId: (stage.batch as any)?.branchId, userId, modelId: stageId }
        );

        return this.transform(updated);
    }

    async getStageStats(branchId: string, stageType?: StageType) {
        const where = stageType ? { stageType } : {};

        const stages = await this.prisma.productionStage.findMany({
            where: {
                ...where,
                batch: { branchId },
            },
            select: {
                stageType: true,
                status: true,
                inputQty: true,
                outputQty: true,
                rejectedQty: true,
                duration: true,
            },
        });

        const byStage = STAGE_ORDER.map(type => {
            const stageData = stages.filter(s => s.stageType === type);
            const completed = stageData.filter(s => s.status === StageStatus.COMPLETED);
            const totalOutput = completed.reduce((sum, s) => sum + s.outputQty, 0);
            const totalRejected = completed.reduce((sum, s) => sum + s.rejectedQty, 0);
            const avgDuration = completed.length > 0
                ? Math.round(completed.reduce((sum, s) => sum + (s.duration || 0), 0) / completed.length)
                : 0;

            return {
                stageType: type,
                total: stageData.length,
                completed: completed.length,
                inProgress: stageData.filter(s => s.status === StageStatus.IN_PROGRESS).length,
                pending: stageData.filter(s => s.status === StageStatus.PENDING).length,
                totalOutput,
                totalRejected,
                avgDuration,
                yieldRate: totalOutput > 0 ? Math.round(totalOutput / (totalOutput + totalRejected) * 100) : 0,
            };
        });

        return byStage;
    }

    private async updateBatchProgress(batchId: string) {
        const stages = await this.prisma.productionStage.findMany({
            where: { batchId },
        });

        const completedOrSkipped = stages.filter(s =>
            s.status === StageStatus.COMPLETED || s.status === StageStatus.SKIPPED
        ).length;

        const progress = stages.length > 0
            ? Math.round((completedOrSkipped / stages.length) * 100)
            : 0;

        await this.prisma.productionBatch.update({
            where: { id: batchId },
            data: {
                status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'scheduled',
            },
        });
    }

    private transform(s: any) {
        return {
            ...s,
            wastage: s.wastage ? Number(s.wastage) : 0,
            glueUsed: s.glueUsed ? Number(s.glueUsed) : null,
            inkUsed: s.inkUsed ? Number(s.inkUsed) : null,
            wireUsed: s.wireUsed ? Number(s.wireUsed) : null,
        };
    }
}
