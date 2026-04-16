import { Module } from '@nestjs/common';
import { CorrugationController } from './corrugation.controller';
import { CorrugationService } from './corrugation.service';
import { PrismaModule } from '../../prisma/prisma.module';

/**
 * CorrugationModule - Industry-Specific Manufacturing Module
 * 
 * Consolidates all corrugated packaging industry logic:
 * - Reel stock management
 * - Corrugation machine operations
 * - 3-ply/5-ply/7-ply production
 * - Printing, die-cutting, stitching stages
 * - Industry-specific KPIs
 * - Costing models
 * 
 * This module demonstrates the pattern for industry service extraction.
 * Eventually this will be extracted to a separate service.
 */
@Module({
    imports: [PrismaModule],
    controllers: [CorrugationController],
    providers: [CorrugationService],
    exports: [CorrugationService],
})
export class CorrugationModule { }
