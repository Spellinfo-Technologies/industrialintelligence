import { Module } from '@nestjs/common';
import { PharmaController } from './pharma.controller';
import { PharmaService } from './pharma.service';
import { PrismaModule } from '../../prisma/prisma.module';

/**
 * PharmaModule - Pharmaceutical Manufacturing Industry Module
 * 
 * FDA/GMP compliant manufacturing:
 * - Batch records with deviation tracking
 * - Electronic signatures (21 CFR Part 11)
 * - Potency and dissolution testing
 * - Quarantine and release workflows
 */
@Module({
    imports: [PrismaModule],
    controllers: [PharmaController],
    providers: [PharmaService],
    exports: [PharmaService],
})
export class PharmaModule { }
