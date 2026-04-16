import { Module } from '@nestjs/common';
import { ThemingController } from './theming.controller';
import { ThemingService } from './theming.service';

@Module({
    controllers: [ThemingController],
    providers: [ThemingService],
    exports: [ThemingService],
})
export class ThemingModule { }
