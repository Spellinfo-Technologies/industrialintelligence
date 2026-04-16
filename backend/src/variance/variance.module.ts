import { Module } from '@nestjs/common';
import { VarianceController } from './variance.controller';
import { VarianceService } from './variance.service';

@Module({
    controllers: [VarianceController],
    providers: [VarianceService],
    exports: [VarianceService],
})
export class VarianceModule { }
