import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PlatformPrismaService } from './platform-prisma.service';
import { InternalPrismaService } from './internal-prisma.service';
import { IndustryPrismaService } from './industry-prisma.service';

/**
 * PrismaModule - Database access layer
 * 
 * Provides three domain-specific Prisma services:
 * - PlatformPrismaService: Auth, tenants, billing (platform.* schema)
 * - InternalPrismaService: Internal OS, CRM, support (internal.* schema)
 * - IndustryPrismaService: Manufacturing data with tenant scoping (industry.* schemas)
 */
@Global()
@Module({
    providers: [
        PrismaService,           // Legacy - will be deprecated
        PlatformPrismaService,   // Platform Core domain
        InternalPrismaService,   // Internal OS domain
        IndustryPrismaService,   // Industry/Manufacturing domain
    ],
    exports: [
        PrismaService,
        PlatformPrismaService,
        InternalPrismaService,
        IndustryPrismaService,
    ],
})
export class PrismaModule { }

