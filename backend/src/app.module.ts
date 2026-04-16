import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { StaffModule } from './staff/staff.module';
import { QcModule } from './qc/qc.module';
import { CrmModule } from './crm/crm.module';
import { FinanceModule } from './finance/finance.module';
import { ProformaModule } from './proforma/proforma.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { CommonModule } from './common/common.module';
import { MachineModule } from './machines/machine.module';
import { KpiModule } from './kpi/kpi.module';
import { AuditModule } from './audit/audit.module';
import { BatchModule } from './batch/batch.module';
import { OrderModule } from './orders/order.module';
import { MaterialModule } from './materials/material.module';
import { SupplierModule } from './suppliers/supplier.module';
import { DispatchModule } from './dispatch/dispatch.module';
import { PartModule } from './parts/part.module';
import { PurchaseOrderModule } from './purchase-orders/purchase-order.module';
import { ReelModule } from './reels/reel.module';
import { ProductionStageModule } from './production-stages/stage.module';
import { HealthModule } from './health/health.module';
import { VarianceModule } from './variance/variance.module';
import { EnergyModule } from './energy/energy.module';
import { ReportsModule } from './reports/reports.module';
import { JobsModule } from './jobs/jobs.module';
import { IndustryKpiModule } from './industry-kpi/industry-kpi.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { ThemingModule } from './theming/theming.module';
import { ProfitSimulatorModule } from './profit-simulator/profit-simulator.module';
import { BenchmarksModule } from './benchmarks/benchmarks.module';
import { LeadsModule } from './leads/leads.module';
import { InternalOSModule } from './internal-os/internal-os.module';
import { IndustriesModule } from './industries/industries.module';
import { AiModule } from './ai/ai.module';
import { OeeModule } from './oee/oee.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Structured logging with Pino
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          level: configService.get('LOG_LEVEL', 'info'),
          transport: configService.get('NODE_ENV') !== 'production'
            ? { target: 'pino-pretty', options: { colorize: true } }
            : undefined,
          autoLogging: true,
          redact: ['req.headers.authorization', 'req.headers.cookie'], // Don't log sensitive headers
          customProps: () => ({
            service: 'industrial-intelligence-api',
          }),
        },
      }),
      inject: [ConfigService],
    }),
    // Rate limiting: 100 requests per minute per IP
    ThrottlerModule.forRoot([{
      ttl: 60000,    // 1 minute window
      limit: 100,    // 100 requests per window
    }]),
    PrismaModule,
    CommonModule, // Global audit service
    HealthModule, // Health check endpoints
    AuthModule,
    AdminModule,
    StaffModule,
    QcModule,
    CrmModule,
    FinanceModule,
    ProformaModule,
    DashboardModule,
    MachineModule,
    KpiModule,
    AuditModule,
    BatchModule,
    OrderModule,
    MaterialModule,
    SupplierModule,
    DispatchModule,
    PartModule,
    PurchaseOrderModule,
    ReelModule,
    ProductionStageModule,
    VarianceModule,  // Financial variance tracking
    EnergyModule,    // Energy consumption tracking
    ReportsModule,   // PDF report generation
    JobsModule.forRoot(),      // Background job processing (BullMQ) - Redis optional
    IndustryKpiModule, // Industry-specific KPI configurations
    WebhooksModule,  // Event notification system
    ThemingModule,   // White-label theming
    ProfitSimulatorModule, // Tier 3: What-if profit analysis
    BenchmarksModule,      // Tier 3: Cross-factory benchmarking
    LeadsModule,           // B2B lead capture & scoring
    InternalOSModule,      // Internal OS: CRM, Billing, Support, Analytics
    IndustriesModule,      // Industry-specific modules (Corrugation, Labels, etc.)
    AiModule.forRoot(),              // AI Revenue Engine: Prospecting, Outreach, Signals
    OeeModule,             // Real-Time OEE: Availability × Performance × Quality
  ],
  controllers: [],
  providers: [
    // Apply rate limiting globally
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }




