import { Module } from '@nestjs/common';
import { IndustryKpiController } from './industry-kpi.controller';
import { IndustryKpiService } from './industry-kpi.service';

@Module({
    controllers: [IndustryKpiController],
    providers: [IndustryKpiService],
    exports: [IndustryKpiService],
})
export class IndustryKpiModule { }
