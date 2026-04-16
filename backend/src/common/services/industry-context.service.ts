import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * IndustryContextService - Industry-specific routing and configuration
 * 
 * Determines which industry a request belongs to and loads
 * industry-specific configurations, KPIs, and workflow definitions.
 * 
 * This is the foundation for multi-industry service extraction.
 */

export interface IndustryConfig {
    id: string;
    code: string;
    name: string;
    productionStages: string[];
    qcParameters: string[];
    kpiDefinitions: KpiDefinition[];
    costingModel: CostingModel;
    complianceRequirements: string[];
}

export interface KpiDefinition {
    name: string;
    formula: string;
    unit: string;
    target?: number;
    threshold?: {
        warning: number;
        critical: number;
    };
}

export interface CostingModel {
    type: 'job' | 'process' | 'hybrid';
    costElements: string[];
    overheadAllocation: 'direct' | 'activity-based' | 'percentage';
}

// Industry-specific production stage configurations
const INDUSTRY_CONFIGS: Record<string, Partial<IndustryConfig>> = {
    CORRUGATION: {
        productionStages: [
            'REEL_STOCK',
            'CORRUGATION',
            '3PLY_5PLY_7PLY',
            'PRINTING',
            'DIE_CUTTING',
            'STITCHING_GLUING',
            'PACKING',
            'DISPATCH',
        ],
        qcParameters: ['BF', 'GSM', 'MOISTURE', 'ECT', 'BCT', 'ADHESION'],
        costingModel: {
            type: 'job',
            costElements: ['reel', 'ink', 'adhesive', 'labor', 'machine', 'overhead'],
            overheadAllocation: 'activity-based',
        },
        complianceRequirements: ['ISO_9001'],
    },
    LABELS: {
        productionStages: [
            'SUBSTRATE_PREP',
            'FLEXO_PRINTING',
            'DIGITAL_PRINTING',
            'DIE_CUTTING',
            'LAMINATION',
            'FINISHING',
            'INSPECTION',
            'DISPATCH',
        ],
        qcParameters: ['ADHESION', 'COLOR_MATCH', 'REGISTRATION', 'OPACITY'],
        costingModel: {
            type: 'job',
            costElements: ['substrate', 'ink', 'plates', 'labor', 'machine', 'overhead'],
            overheadAllocation: 'direct',
        },
        complianceRequirements: ['ISO_9001', 'FSC'],
    },
    PHARMA: {
        productionStages: [
            'RAW_MATERIAL_SAMPLING',
            'WEIGHING_DISPENSING',
            'GRANULATION',
            'COMPRESSION',
            'COATING',
            'BLISTER_PACKING',
            'SECONDARY_PACKING',
            'QUARANTINE',
            'QC_RELEASE',
        ],
        qcParameters: ['POTENCY', 'DISSOLUTION', 'DISINTEGRATION', 'HARDNESS', 'WEIGHT_VARIATION'],
        costingModel: {
            type: 'process',
            costElements: ['api', 'excipients', 'packaging', 'labor', 'machine', 'utilities', 'qc'],
            overheadAllocation: 'activity-based',
        },
        complianceRequirements: ['FDA_CFR21_11', 'GMP', 'WHO_GMP', 'ICH_GUIDELINES'],
    },
    FOOD: {
        productionStages: [
            'RAW_MATERIAL_RECEIVING',
            'PROCESSING',
            'COOKING',
            'COOLING',
            'PACKAGING',
            'METAL_DETECTION',
            'LABELING',
            'DISPATCH',
        ],
        qcParameters: ['TEMPERATURE', 'PH', 'MOISTURE', 'MICROBIAL', 'ALLERGENS'],
        costingModel: {
            type: 'process',
            costElements: ['raw_materials', 'packaging', 'labor', 'utilities', 'cold_chain'],
            overheadAllocation: 'percentage',
        },
        complianceRequirements: ['HACCP', 'FSSAI', 'ISO_22000'],
    },
    TEXTILES: {
        productionStages: [
            'YARN_RECEIVING',
            'WEAVING',
            'DYEING',
            'PRINTING',
            'FINISHING',
            'CUTTING',
            'STITCHING',
            'INSPECTION',
            'PACKING',
        ],
        qcParameters: ['GSM', 'SHRINKAGE', 'COLOR_FASTNESS', 'TENSILE_STRENGTH'],
        costingModel: {
            type: 'process',
            costElements: ['yarn', 'dyes', 'chemicals', 'labor', 'machine', 'utilities'],
            overheadAllocation: 'activity-based',
        },
        complianceRequirements: ['OEKO_TEX', 'GOTS'],
    },
};

@Injectable()
export class IndustryContextService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Get industry configuration by code
     */
    async getIndustryConfig(industryCode: string): Promise<IndustryConfig> {
        const industry = await this.prisma.industry.findUnique({
            where: { code: industryCode },
        });

        if (!industry) {
            throw new NotFoundException(`Industry not found: ${industryCode}`);
        }

        const staticConfig = INDUSTRY_CONFIGS[industryCode] || {};

        return {
            id: industry.id,
            code: industry.code,
            name: industry.name,
            productionStages: staticConfig.productionStages || [],
            qcParameters: staticConfig.qcParameters || [],
            kpiDefinitions: this.getKpiDefinitions(industryCode),
            costingModel: staticConfig.costingModel || {
                type: 'job',
                costElements: ['material', 'labor', 'overhead'],
                overheadAllocation: 'percentage',
            },
            complianceRequirements: staticConfig.complianceRequirements || [],
        };
    }

    /**
     * Get industry for a branch
     */
    async getIndustryForBranch(branchId: string): Promise<IndustryConfig> {
        const branch = await this.prisma.branch.findUnique({
            where: { id: branchId },
            include: {
                company: {
                    include: {
                        industry: true,
                    },
                },
            },
        });

        if (!branch?.company?.industry) {
            throw new NotFoundException(`Branch or industry not found: ${branchId}`);
        }

        return this.getIndustryConfig(branch.company.industry.code);
    }

    /**
     * Get production stages for an industry
     */
    getProductionStages(industryCode: string): string[] {
        return INDUSTRY_CONFIGS[industryCode]?.productionStages || [];
    }

    /**
     * Get QC parameters for an industry
     */
    getQcParameters(industryCode: string): string[] {
        return INDUSTRY_CONFIGS[industryCode]?.qcParameters || [];
    }

    /**
     * Get KPI definitions for an industry
     */
    private getKpiDefinitions(industryCode: string): KpiDefinition[] {
        // Common KPIs across all industries
        const commonKpis: KpiDefinition[] = [
            {
                name: 'OEE',
                formula: 'Availability × Performance × Quality',
                unit: '%',
                target: 85,
                threshold: { warning: 70, critical: 50 },
            },
            {
                name: 'On-Time Delivery',
                formula: '(Orders Delivered On-Time / Total Orders) × 100',
                unit: '%',
                target: 95,
                threshold: { warning: 90, critical: 80 },
            },
            {
                name: 'First Pass Yield',
                formula: '(Good Units / Total Units) × 100',
                unit: '%',
                target: 98,
                threshold: { warning: 95, critical: 90 },
            },
        ];

        // Industry-specific KPIs
        const industryKpis: Record<string, KpiDefinition[]> = {
            CORRUGATION: [
                {
                    name: 'Deckle Utilization',
                    formula: '(Used Deckle / Available Deckle) × 100',
                    unit: '%',
                    target: 90,
                },
                {
                    name: 'Reel Waste',
                    formula: '(Waste Reel / Total Reel) × 100',
                    unit: '%',
                    target: 3,
                    threshold: { warning: 5, critical: 8 },
                },
            ],
            PHARMA: [
                {
                    name: 'Batch Success Rate',
                    formula: '(Approved Batches / Total Batches) × 100',
                    unit: '%',
                    target: 99,
                },
                {
                    name: 'Deviation Rate',
                    formula: 'Deviations per 100 Batches',
                    unit: 'per 100',
                    target: 2,
                    threshold: { warning: 5, critical: 10 },
                },
            ],
            FOOD: [
                {
                    name: 'HACCP Compliance',
                    formula: '(Compliant CCPs / Total CCPs) × 100',
                    unit: '%',
                    target: 100,
                },
                {
                    name: 'Temperature Deviation',
                    formula: 'Temperature Deviations per Day',
                    unit: 'count',
                    target: 0,
                    threshold: { warning: 1, critical: 3 },
                },
            ],
        };

        return [...commonKpis, ...(industryKpis[industryCode] || [])];
    }

    /**
     * Validate if a production stage is valid for an industry
     */
    isValidStage(industryCode: string, stage: string): boolean {
        const stages = this.getProductionStages(industryCode);
        return stages.includes(stage);
    }

    /**
     * Get all supported industries
     */
    getSupportedIndustries(): string[] {
        return Object.keys(INDUSTRY_CONFIGS);
    }
}
