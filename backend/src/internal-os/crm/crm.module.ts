import { Module } from '@nestjs/common';
import { CRMController } from './crm.controller';
import { CRMService } from './crm.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [PrismaModule, AuditModule],
    controllers: [CRMController],
    providers: [CRMService],
    exports: [CRMService],
})
export class CRMModule { }
