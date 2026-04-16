import { Module } from '@nestjs/common';
import { OeeService } from './oee.service';
import { OeeController } from './oee.controller';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * OEE Module - Overall Equipment Effectiveness
 * 
 * Production-grade real-time OEE tracking for manufacturing:
 * - Log production events (output, waste, rework)
 * - Track downtime with root cause analysis
 * - Compute OEE = Availability × Performance × Quality
 * - Pre-computed snapshots for dashboard performance
 */
@Module({
    imports: [PrismaModule],
    controllers: [OeeController],
    providers: [OeeService],
    exports: [OeeService],
})
export class OeeModule { }
