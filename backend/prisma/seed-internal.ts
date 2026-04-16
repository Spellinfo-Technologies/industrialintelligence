import { PrismaClient, InternalRole } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Seeding Internal OS...');

    const founderEmail = process.env.FOUNDER_EMAIL || 'founder@industrialintelligence.io';
    const founderPassword = process.env.FOUNDER_PASSWORD || 'ChangeMe123!';
    const founderName = process.env.FOUNDER_NAME || 'Founder Admin';

    const hashedPassword = await bcryptjs.hash(founderPassword, 12);

    // Create Founder
    const founder = await prisma.internalUser.upsert({
        where: { email: founderEmail },
        update: { name: founderName, password: hashedPassword, isActive: true },
        create: {
            email: founderEmail,
            password: hashedPassword,
            name: founderName,
            role: InternalRole.FOUNDER,
            isActive: true,
        },
    });
    console.log(`✅ Founder: ${founder.email}`);

    // Team members
    const team = [
        { email: 'sales@industrialintelligence.io', name: 'Sales Director', role: InternalRole.SALES_DIRECTOR },
        { email: 'sdr@industrialintelligence.io', name: 'SDR Team', role: InternalRole.SDR },
        { email: 'finance@industrialintelligence.io', name: 'Finance Head', role: InternalRole.FINANCE },
        { email: 'support@industrialintelligence.io', name: 'Support Lead', role: InternalRole.SUPPORT },
        { email: 'csm@industrialintelligence.io', name: 'Customer Success', role: InternalRole.CUSTOMER_SUCCESS },
    ];

    for (const u of team) {
        const exists = await prisma.internalUser.findUnique({ where: { email: u.email } });
        if (!exists) {
            await prisma.internalUser.create({ data: { ...u, password: hashedPassword, isActive: true } });
            console.log(`✅ ${u.email}`);
        }
    }

    // Sample CRM Company (strings for employeeCount and annualRevenue)
    const company = await prisma.cRMCompany.upsert({
        where: { id: 'sample-001' },
        update: {},
        create: {
            id: 'sample-001',
            name: 'Sample Manufacturing Co.',
            industry: 'Corrugation',
            annualRevenue: '50000000',
            employeeCount: '200',
            city: 'Mumbai',
            state: 'Maharashtra',
            status: 'PROSPECT',
            ownerId: founder.id,
        },
    });
    console.log(`✅ Company: ${company.name}`);

    // Sample Contact
    await prisma.cRMContact.upsert({
        where: { id: 'contact-001' },
        update: {},
        create: {
            id: 'contact-001',
            companyId: company.id,
            name: 'Rajesh Kumar',
            email: 'rajesh@sample-mfg.example.com',
            phone: '+91-9876543210',
            title: 'Plant Head',
            isPrimary: true,
        },
    });
    console.log(`✅ Contact`);

    // Sample Hot Lead
    await prisma.websiteLead.upsert({
        where: { id: 'lead-001' },
        update: {},
        create: {
            id: 'lead-001',
            name: 'Suresh Patel',
            email: 'suresh@testfactory.com',
            phone: '+91-9812345678',
            company: 'Test Factory Pvt Ltd',
            industry: 'Packaging',
            revenueband: '10-50cr',
            pain: 'OEE',
            urgency: 'Evaluating now',
            role: 'CEO',
            score: 75,
            status: 'NEW',
            source: 'homepage_cta',
            assignedToId: founder.id,
        },
    });
    console.log(`✅ Hot Lead (score: 75)`);

    console.log('\n🎉 Seeding complete!');
    console.log(`📝 Login: ${founderEmail} / ${founderPassword}`);
}

main()
    .catch((e) => { console.error('❌', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
