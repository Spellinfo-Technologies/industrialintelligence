import { Module } from '@nestjs/common';
import { LabelsController } from './labels.controller';
import { LabelsService } from './labels.service';
import { PrismaModule } from '../../prisma/prisma.module';

/**
 * LabelsModule - Labels & Stickers Industry Module
 * 
 * Consolidates all labels/stickers industry logic:
 * - Substrate management
 * - Flexo/digital printing
 * - Die-cutting operations
 * - Impression counting
 * - Industry-specific KPIs
 */
@Module({
    imports: [PrismaModule],
    controllers: [LabelsController],
    providers: [LabelsService],
    exports: [LabelsService],
})
export class LabelsModule { }
