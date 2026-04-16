import { Module } from '@nestjs/common';
import { ReelController } from './reel.controller';
import { ReelService } from './reel.service';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [ReelController],
    providers: [ReelService],
    exports: [ReelService],
})
export class ReelModule { }
