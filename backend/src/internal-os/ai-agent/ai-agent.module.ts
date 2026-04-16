import { Module } from '@nestjs/common';
import { AIAgentService } from './ai-agent.service';
import { AIAgentController } from './ai-agent.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
    imports: [PrismaModule, AuditModule],
    controllers: [AIAgentController],
    providers: [AIAgentService],
    exports: [AIAgentService],
})
export class AIAgentModule { }
