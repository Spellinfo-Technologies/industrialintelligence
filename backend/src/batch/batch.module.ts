import { Module } from '@nestjs/common';
import { BatchController } from './batch.controller';
import { BatchService } from './batch.service';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [BatchController],
    providers: [BatchService],
    exports: [BatchService],
})
export class BatchModule { }
