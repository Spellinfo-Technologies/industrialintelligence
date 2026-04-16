import { Module } from '@nestjs/common';
import { AISalesController } from './ai-sales.controller';
import { AISalesService } from './ai-sales.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [PrismaModule, AuditModule],
    controllers: [AISalesController],
    providers: [AISalesService],
    exports: [AISalesService],
})
export class AISalesModule { }
