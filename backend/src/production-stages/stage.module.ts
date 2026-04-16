import { Module } from '@nestjs/common';
import { ProductionStageController } from './stage.controller';
import { ProductionStageService } from './stage.service';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [ProductionStageController],
    providers: [ProductionStageService],
    exports: [ProductionStageService],
})
export class ProductionStageModule { }
