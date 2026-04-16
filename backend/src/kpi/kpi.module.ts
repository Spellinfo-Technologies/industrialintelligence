import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { KpiController } from './kpi.controller';
import { KpiService } from './kpi.service';
import { KpiSchedulerService } from './kpi-scheduler.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule, ScheduleModule.forRoot()],
    controllers: [KpiController],
    providers: [KpiService, KpiSchedulerService],
    exports: [KpiService],
})
export class KpiModule { }
