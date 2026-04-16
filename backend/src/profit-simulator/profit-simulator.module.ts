import { Module } from '@nestjs/common';
import { ProfitSimulatorController } from './profit-simulator.controller';
import { ProfitSimulatorService } from './profit-simulator.service';

@Module({
    controllers: [ProfitSimulatorController],
    providers: [ProfitSimulatorService],
    exports: [ProfitSimulatorService],
})
export class ProfitSimulatorModule { }
