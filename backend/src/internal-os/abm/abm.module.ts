import { Module } from '@nestjs/common';
import { ABMController } from './abm.controller';
import { ABMService } from './abm.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ABMController],
    providers: [ABMService],
    exports: [ABMService],
})
export class ABMModule { }
