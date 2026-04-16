import { PrismaClient, InternalRole } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Seeding Demo Data for Revenue OS...');

    // Get founder
    const founderEmail = process.env.FOUNDER_EMAIL || 'founder@industrialintelligence.io';
    const founderPassword = process.env.FOUNDER_PASSWORD || 'ChangeMe123!';
    const hashedPassword = await bcryptjs.hash(founderPassword, 12);

    const founder = await prisma.internalUser.upsert({
        where: { email: founderEmail },
        update: {},
        create: {
            email: founderEmail,
            password: hashedPassword,
            name: 'Founder Admin',
            role: InternalRole.FOUNDER,
            isActive: true,
        },
    });
    console.log(`✅ Founder: ${founder.email}`);

    // ============ LEADS ============
    const leadsData = [
        { id: 'lead-demo-001', name: 'Amit Sharma', email: 'amit@packwell.com', company: 'Packwell Industries', industry: 'Corrugation', score: 92, status: 'NEW', urgency: 'Urgent', source: 'homepage_cta', role: 'Plant Director', phone: '+91-9812345001' },
        { id: 'lead-demo-002', name: 'Priya Patel', email: 'priya@printmax.in', company: 'PrintMax Solutions', industry: 'Printing', score: 85, status: 'CONTACTED', urgency: 'High', source: 'linkedin', role: 'Operations Head', phone: '+91-9812345002' },
        { id: 'lead-demo-003', name: 'Rajesh Kumar', email: 'rajesh@boxcraft.co', company: 'BoxCraft Packaging', industry: 'Packaging', score: 78, status: 'QUALIFIED', urgency: 'Medium', source: 'referral', role: 'CEO', phone: '+91-9812345003' },
        { id: 'lead-demo-004', name: 'Sunita Verma', email: 'sunita@flexoprint.com', company: 'Flexo Print Limited', industry: 'Corrugation', score: 71, status: 'NEW', urgency: 'Evaluating now', source: 'trade_show', role: 'VP Operations', phone: '+91-9812345004' },
        { id: 'lead-demo-005', name: 'Vikram Singh', email: 'vikram@paperboard.net', company: 'Paperboard Industries', industry: 'Manufacturing', score: 88, status: 'NEW', urgency: 'Urgent', source: 'homepage_cta', role: 'MD', phone: '+91-9812345005' },
        { id: 'lead-demo-006', name: 'Neha Gupta', email: 'neha@rapidpack.in', company: 'RapidPack Systems', industry: 'Packaging', score: 65, status: 'CONTACTED', urgency: 'Medium', source: 'cold_email', role: 'Production Manager', phone: '+91-9812345006' },
        { id: 'lead-demo-007', name: 'Arjun Mehta', email: 'arjun@smartbox.co', company: 'SmartBox Corp', industry: 'Corrugation', score: 45, status: 'NEW', urgency: 'Low', source: 'homepage_cta', role: 'Plant Head', phone: '+91-9812345007' },
    ];

    for (const lead of leadsData) {
        await prisma.websiteLead.upsert({
            where: { id: lead.id },
            update: { score: lead.score },
            create: {
                id: lead.id,
                name: lead.name,
                email: lead.email,
                phone: lead.phone,
                company: lead.company,
                industry: lead.industry,
                revenueband: '10-50cr',
                pain: 'OEE',
                urgency: lead.urgency,
                role: lead.role,
                score: lead.score,
                status: lead.status,
                source: lead.source,
                assignedToId: founder.id,
            },
        });
    }
    console.log(`✅ ${leadsData.length} Demo Leads created`);

    // ============ CRM COMPANIES ============
    const companiesData = [
        { id: 'company-demo-001', name: 'Corrugated Kings Ltd', industry: 'Corrugation', status: 'ACTIVE', annualRevenue: '120000000', employeeCount: '500', city: 'Mumbai', state: 'Maharashtra' },
        { id: 'company-demo-002', name: 'PrintPro Industries', industry: 'Printing', status: 'ACTIVE', annualRevenue: '75000000', employeeCount: '250', city: 'Pune', state: 'Maharashtra' },
        { id: 'company-demo-003', name: 'PackWise Solutions', industry: 'Packaging', status: 'PROSPECT', annualRevenue: '45000000', employeeCount: '180', city: 'Delhi', state: 'Delhi' },
        { id: 'company-demo-004', name: 'FlexBoard Manufacturing', industry: 'Corrugation', status: 'ACTIVE', annualRevenue: '95000000', employeeCount: '320', city: 'Ahmedabad', state: 'Gujarat' },
        { id: 'company-demo-005', name: 'BoxCraft International', industry: 'Packaging', status: 'PROSPECT', annualRevenue: '30000000', employeeCount: '120', city: 'Chennai', state: 'Tamil Nadu' },
    ];

    for (const company of companiesData) {
        await prisma.cRMCompany.upsert({
            where: { id: company.id },
            update: {},
            create: {
                id: company.id,
                name: company.name,
                industry: company.industry,
                annualRevenue: company.annualRevenue,
                employeeCount: company.employeeCount,
                city: company.city,
                state: company.state,
                status: company.status,
                ownerId: founder.id,
            },
        });
    }
    console.log(`✅ ${companiesData.length} Demo Companies created`);

    // ============ DEALS (Model name is 'Deal' not 'CRMDeal') ============
    const dealsData = [
        { id: 'deal-demo-001', companyId: 'company-demo-001', title: 'Enterprise OEE Suite', value: 2500000, stage: 'NEGOTIATION', probability: 75 },
        { id: 'deal-demo-002', companyId: 'company-demo-001', title: 'Annual Maintenance Contract', value: 500000, stage: 'WON', probability: 100 },
        { id: 'deal-demo-003', companyId: 'company-demo-002', title: 'Production Intelligence Module', value: 1800000, stage: 'PROPOSAL', probability: 60 },
        { id: 'deal-demo-004', companyId: 'company-demo-003', title: 'Starter Pack License', value: 750000, stage: 'DEMO', probability: 40 },
        { id: 'deal-demo-005', companyId: 'company-demo-004', title: 'Full Platform Implementation', value: 4200000, stage: 'QUALIFIED', probability: 30 },
        { id: 'deal-demo-006', companyId: 'company-demo-005', title: 'Pilot Program', value: 350000, stage: 'LEAD', probability: 20 },
    ];

    for (const deal of dealsData) {
        await prisma.deal.upsert({
            where: { id: deal.id },
            update: { value: deal.value },
            create: {
                id: deal.id,
                companyId: deal.companyId,
                title: deal.title,
                value: deal.value,
                stage: deal.stage,
                probability: deal.probability,
                expectedClose: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                ownerId: founder.id,
            },
        });
    }
    console.log(`✅ ${dealsData.length} Demo Deals created`);

    // ============ DEMO BOOKINGS (uses crmCompanyId, duration) ============
    const counter = { value: 1 };
    const demosData = [
        { id: 'demo-demo-001', crmCompanyId: 'company-demo-003', status: 'SCHEDULED', demoType: 'DISCOVERY' },
        { id: 'demo-demo-002', crmCompanyId: 'company-demo-004', status: 'COMPLETED', demoType: 'FULL_DEMO' },
        { id: 'demo-demo-003', crmCompanyId: 'company-demo-005', status: 'SCHEDULED', demoType: 'EXECUTIVE_BRIEF' },
    ];

    for (const demo of demosData) {
        await prisma.demoBooking.upsert({
            where: { id: demo.id },
            update: {},
            create: {
                id: demo.id,
                crmCompanyId: demo.crmCompanyId,
                scheduledAt: new Date(Date.now() + (counter.value++ * 2) * 24 * 60 * 60 * 1000),
                status: demo.status,
                demoType: demo.demoType,
                duration: 60,
                conductedById: founder.id,
            },
        });
    }
    console.log(`✅ ${demosData.length} Demo Bookings created`);

    // ============ PROPOSALS (uses crmCompanyId, proposalNo, subtotal, tax, total) ============
    const proposalsData = [
        { id: 'proposal-demo-001', proposalNo: 'PROP-2026-001', crmCompanyId: 'company-demo-001', title: 'Enterprise OEE Implementation Proposal', total: 2500000, status: 'SENT' },
        { id: 'proposal-demo-002', proposalNo: 'PROP-2026-002', crmCompanyId: 'company-demo-002', title: 'Production Intelligence Monthly Plan', total: 1800000, status: 'DRAFT' },
        { id: 'proposal-demo-003', proposalNo: 'PROP-2026-003', crmCompanyId: 'company-demo-003', title: 'Starter Bundle Quote', total: 750000, status: 'ACCEPTED' },
    ];

    for (const proposal of proposalsData) {
        await prisma.proposal.upsert({
            where: { id: proposal.id },
            update: {},
            create: {
                id: proposal.id,
                proposalNo: proposal.proposalNo,
                crmCompanyId: proposal.crmCompanyId,
                title: proposal.title,
                subtotal: proposal.total,
                tax: 0,
                total: proposal.total,
                status: proposal.status,
                validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                createdById: founder.id,
            },
        });
    }
    console.log(`✅ ${proposalsData.length} Demo Proposals created`);

    console.log('\n🎉 Demo Data Seeding Complete!');
    console.log('📊 Total: 7 Leads, 5 Companies, 6 Deals, 3 Proposals, 3 Demo Bookings');
}

main()
    .catch((e) => { console.error('❌ Seed Error:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
