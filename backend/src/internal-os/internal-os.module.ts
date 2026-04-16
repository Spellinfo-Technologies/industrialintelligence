import { Module } from '@nestjs/common';
import { InternalAuthModule } from './auth/internal-auth.module';
import { AuditModule } from './audit/audit.module';
import { CRMModule } from './crm/crm.module';
import { BillingModule } from './billing/billing.module';
import { SupportModule } from './support/support.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { LeadIntelligenceModule } from './lead-intelligence/lead-intelligence.module';
import { DemoModule } from './demo/demo.module';
import { ProposalModule } from './proposals/proposal.module';
import { AISalesModule } from './ai-sales/ai-sales.module';
import { ExpansionModule } from './expansion/expansion.module';
import { RetentionModule } from './retention/retention.module';
import { ABMModule } from './abm/abm.module';
import { FinanceModule } from './finance/finance.module';
import { AIAgentModule } from './ai-agent/ai-agent.module';

/**
 * Internal Operating System Module
 * 
 * Complete Revenue Engine + Internal Company OS:
 * - Phase 1: Lead Intelligence (scoring, stakeholders, signals)
 * - Phase 2: Invite-Only Demo (NDA, booking, tracking)
 * - Phase 3: AI Sales Workforce (email, WhatsApp, multi-language)
 * - Phase 4: AI Agent Engine (SDR, Pre-Sales, Deal, Nurture, Retention)
 * - Phase 5: Expansion Revenue (signals, upsell detection)
 * - Phase 6: Retention Intelligence (health scoring, QBR)
 * - Phase 7: ABM Engine (industry templates, demo scripts)
 * - Phase 8: Internal Finance (GST invoicing, collections)
 * - Phase 9: Audit & Governance (immutable logging)
 */
@Module({
    imports: [
        // Core Auth & Audit
        InternalAuthModule,
        AuditModule,

        // Revenue Engine
        LeadIntelligenceModule,
        DemoModule,
        ProposalModule,
        AISalesModule,
        AIAgentModule,  // AI Sales Workforce v2
        ExpansionModule,
        RetentionModule,
        ABMModule,

        // Internal Finance
        FinanceModule,

        // Operations
        CRMModule,
        BillingModule,
        SupportModule,
        AnalyticsModule,
    ],
    exports: [
        InternalAuthModule,
        AuditModule,
        LeadIntelligenceModule,
        DemoModule,
        ProposalModule,
        AISalesModule,
        AIAgentModule,
        ExpansionModule,
        RetentionModule,
        ABMModule,
        FinanceModule,
        CRMModule,
        BillingModule,
        SupportModule,
        AnalyticsModule,
    ],
})
export class InternalOSModule { }

