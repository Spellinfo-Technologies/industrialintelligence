import { Module } from '@nestjs/common';
import { ExpansionController } from './expansion.controller';
import { ExpansionService } from './expansion.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [PrismaModule, AuditModule],
    controllers: [ExpansionController],
    providers: [ExpansionService],
    exports: [ExpansionService],
})
export class ExpansionModule { }
