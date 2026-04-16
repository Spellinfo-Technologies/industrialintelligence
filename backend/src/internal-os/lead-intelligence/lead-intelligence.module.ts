import { Module } from '@nestjs/common';
import { LeadIntelligenceController } from './lead-intelligence.controller';
import { LeadIntelligenceService } from './lead-intelligence.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [PrismaModule, AuditModule],
    controllers: [LeadIntelligenceController],
    providers: [LeadIntelligenceService],
    exports: [LeadIntelligenceService],
})
export class LeadIntelligenceModule { }
