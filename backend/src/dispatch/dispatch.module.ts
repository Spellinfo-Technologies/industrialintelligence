import { Module } from '@nestjs/common';
import { DispatchController } from './dispatch.controller';
import { DispatchService } from './dispatch.service';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [DispatchController],
    providers: [DispatchService],
    exports: [DispatchService],
})
export class DispatchModule { }
