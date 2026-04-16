import { PrismaClient, InternalRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Comprehensive Seed Script for Industrial Intelligence Platform
 * 
 * Creates test users for:
 * 1. Internal Revenue OS Users (Founder, Sales, SDR, Finance, Support, CSM)
 * 2. Corrugation Industry Customer Users (Admin, Manager, Operator roles)
 * 
 * Run with: npx ts-node prisma/seed-all.ts
 */

async function main() {
    console.log('🌱 Seeding Industrial Intelligence Platform...\n');

    const defaultPassword = 'Demo@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 12);

    // ========================================
    // PART 1: INTERNAL REVENUE OS USERS
    // ========================================
    console.log('📦 PART 1: Internal Revenue OS Users');
    console.log('=====================================');

    const internalUsers = [
        { email: 'founder@industrialintelligence.io', name: 'CJ Mano (Founder)', role: InternalRole.FOUNDER },
        { email: 'ceo@industrialintelligence.io', name: 'CEO Admin', role: InternalRole.FOUNDER },
        { email: 'sales@industrialintelligence.io', name: 'Sales Director', role: InternalRole.SALES_DIRECTOR },
        { email: 'sdr1@industrialintelligence.io', name: 'SDR - Priya', role: InternalRole.SDR },
        { email: 'sdr2@industrialintelligence.io', name: 'SDR - Rahul', role: InternalRole.SDR },
        { email: 'finance@industrialintelligence.io', name: 'Finance Head', role: InternalRole.FINANCE },
        { email: 'support@industrialintelligence.io', name: 'Support Lead', role: InternalRole.SUPPORT },
        { email: 'csm@industrialintelligence.io', name: 'Customer Success Manager', role: InternalRole.CUSTOMER_SUCCESS },
    ];

    for (const u of internalUsers) {
        await prisma.internalUser.upsert({
            where: { email: u.email },
            update: { name: u.name, password: hashedPassword, isActive: true },
            create: { ...u, password: hashedPassword, isActive: true },
        });
        console.log(`  ✅ ${u.role.padEnd(20)} | ${u.email}`);
    }

    // ========================================
    // PART 2: CORRUGATION INDUSTRY SETUP
    // ========================================
    console.log('\n📦 PART 2: Corrugation Industry Setup');
    console.log('======================================');

    // Create Corrugation Industry
    const corrugationIndustry = await prisma.industry.upsert({
        where: { code: 'CORRUGATION' },
        update: {},
        create: {
            name: 'Corrugated Packaging',
            code: 'CORRUGATION',
            description: 'Box manufacturing, corrugators, sheet plants, flexo printing',
            icon: 'package',
        },
    });
    console.log(`  ✅ Industry: ${corrugationIndustry.name}`);

    // ========================================
    // COMPANY 1: SK ENTERPRISES (Premium Customer)
    // ========================================
    const skEnterprises = await prisma.company.upsert({
        where: { code: 'SKENT' },
        update: {},
        create: {
            industryId: corrugationIndustry.id,
            name: 'SK Enterprises',
            code: 'SKENT',
            legalName: 'SK Enterprises Pvt Ltd',
            email: 'admin@skenterprises.in',
            phone: '+91-9876543210',
            city: 'Hosur',
            state: 'Tamil Nadu',
            gstin: '33AABCS1234A1ZY',
        },
    });
    console.log(`  ✅ Company: ${skEnterprises.name}`);

    // SK Enterprises - Main Plant
    let skMainPlant = await prisma.branch.findFirst({
        where: { companyId: skEnterprises.id, code: 'SK-MAIN' },
    });
    if (!skMainPlant) {
        skMainPlant = await prisma.branch.create({
            data: {
                companyId: skEnterprises.id,
                name: 'SK Main Plant - Hosur',
                code: 'SK-MAIN',
                type: 'plant',
                isHeadOffice: true,
                city: 'Hosur',
                state: 'Tamil Nadu',
            },
        });
    }
    console.log(`  ✅ Branch: ${skMainPlant.name}`);

    // SK Enterprises Users
    const skUsers = [
        { email: 'admin@skenterprises.in', name: 'Supervisor Admin', role: 'admin' },
        { email: 'plant.manager@skenterprises.in', name: 'Plant Manager - Ravi', role: 'manager' },
        { email: 'production@skenterprises.in', name: 'Production Supervisor', role: 'supervisor' },
        { email: 'operator1@skenterprises.in', name: 'Machine Operator - Karthik', role: 'operator' },
        { email: 'operator2@skenterprises.in', name: 'Machine Operator - Suresh', role: 'operator' },
        { email: 'qc@skenterprises.in', name: 'QC Inspector - Lakshmi', role: 'quality' },
        { email: 'dispatch@skenterprises.in', name: 'Dispatch Manager', role: 'dispatch' },
    ];

    for (const u of skUsers) {
        await prisma.user.upsert({
            where: { companyId_email: { companyId: skEnterprises.id, email: u.email } },
            update: { name: u.name, password: hashedPassword },
            create: {
                companyId: skEnterprises.id,
                branchId: skMainPlant.id,
                email: u.email,
                password: hashedPassword,
                name: u.name,
                role: u.role,
            },
        });
        console.log(`    ✅ ${u.role.padEnd(12)} | ${u.email}`);
    }

    // ========================================
    // COMPANY 2: DEMO PACKAGING (Training Account)
    // ========================================
    const demoPackaging = await prisma.company.upsert({
        where: { code: 'DEMO01' },
        update: {},
        create: {
            industryId: corrugationIndustry.id,
            name: 'Demo Packaging Ltd',
            code: 'DEMO01',
            email: 'admin@demo-packaging.com',
            city: 'Bangalore',
            state: 'Karnataka',
        },
    });
    console.log(`  ✅ Company: ${demoPackaging.name}`);

    // Demo Packaging - Head Office
    let demoHO = await prisma.branch.findFirst({
        where: { companyId: demoPackaging.id, code: 'DEMO-HO' },
    });
    if (!demoHO) {
        demoHO = await prisma.branch.create({
            data: {
                companyId: demoPackaging.id,
                name: 'Demo Head Office',
                code: 'DEMO-HO',
                type: 'plant',
                isHeadOffice: true,
                city: 'Bangalore',
                state: 'Karnataka',
            },
        });
    }
    console.log(`  ✅ Branch: ${demoHO.name}`);

    // Demo Packaging Users
    const demoUsers = [
        { email: 'demo@demo-packaging.com', name: 'Demo Admin', role: 'admin' },
        { email: 'manager@demo-packaging.com', name: 'Factory Manager', role: 'manager' },
        { email: 'operator@demo-packaging.com', name: 'Demo Operator', role: 'operator' },
    ];

    for (const u of demoUsers) {
        await prisma.user.upsert({
            where: { companyId_email: { companyId: demoPackaging.id, email: u.email } },
            update: { name: u.name, password: hashedPassword },
            create: {
                companyId: demoPackaging.id,
                branchId: demoHO.id,
                email: u.email,
                password: hashedPassword,
                name: u.name,
                role: u.role,
            },
        });
        console.log(`    ✅ ${u.role.padEnd(12)} | ${u.email}`);
    }

    // ========================================
    // COMPANY 3: PREMIUM CORRUGATORS (Enterprise)
    // ========================================
    const premiumCorrugators = await prisma.company.upsert({
        where: { code: 'PREMCOR' },
        update: {},
        create: {
            industryId: corrugationIndustry.id,
            name: 'Premium Corrugators India',
            code: 'PREMCOR',
            legalName: 'Premium Corrugators India Pvt Ltd',
            email: 'info@premiumcorrugators.com',
            city: 'Chennai',
            state: 'Tamil Nadu',
            gstin: '33AABCP5678B2ZY',
        },
    });
    console.log(`  ✅ Company: ${premiumCorrugators.name}`);

    // Premium Corrugators - Chennai Plant
    let premiumPlant = await prisma.branch.findFirst({
        where: { companyId: premiumCorrugators.id, code: 'PC-CHN' },
    });
    if (!premiumPlant) {
        premiumPlant = await prisma.branch.create({
            data: {
                companyId: premiumCorrugators.id,
                name: 'Chennai Manufacturing Unit',
                code: 'PC-CHN',
                type: 'plant',
                isHeadOffice: true,
                city: 'Chennai',
                state: 'Tamil Nadu',
            },
        });
    }
    console.log(`  ✅ Branch: ${premiumPlant.name}`);

    // Premium Corrugators Users
    const premiumUsers = [
        { email: 'ceo@premiumcorrugators.com', name: 'CEO - Venkat', role: 'admin' },
        { email: 'coo@premiumcorrugators.com', name: 'COO - Priya', role: 'admin' },
        { email: 'plant.head@premiumcorrugators.com', name: 'Plant Head - Kumar', role: 'manager' },
        { email: 'production@premiumcorrugators.com', name: 'Production Manager', role: 'supervisor' },
    ];

    for (const u of premiumUsers) {
        await prisma.user.upsert({
            where: { companyId_email: { companyId: premiumCorrugators.id, email: u.email } },
            update: { name: u.name, password: hashedPassword },
            create: {
                companyId: premiumCorrugators.id,
                branchId: premiumPlant.id,
                email: u.email,
                password: hashedPassword,
                name: u.name,
                role: u.role,
            },
        });
        console.log(`    ✅ ${u.role.padEnd(12)} | ${u.email}`);
    }

    // ========================================
    // SUMMARY
    // ========================================
    console.log('\n' + '='.repeat(60));
    console.log('🎉 SEEDING COMPLETE!');
    console.log('='.repeat(60));
    console.log('\n📋 TEST CREDENTIALS (Password for all: Demo@123)\n');

    console.log('🔐 INTERNAL REVENUE OS (Login at /internal/login):');
    console.log('   └─ founder@industrialintelligence.io  │ Founder');
    console.log('   └─ sales@industrialintelligence.io    │ Sales Director');
    console.log('   └─ sdr1@industrialintelligence.io     │ SDR');
    console.log('   └─ csm@industrialintelligence.io      │ Customer Success');

    console.log('\n🏭 CORRUGATION INDUSTRY CUSTOMERS (Login at /login):');
    console.log('\n   SK ENTERPRISES (Company Code: SKENT)');
    console.log('   └─ admin@skenterprises.in            │ Admin');
    console.log('   └─ plant.manager@skenterprises.in    │ Plant Manager');
    console.log('   └─ operator1@skenterprises.in        │ Operator');

    console.log('\n   DEMO PACKAGING (Company Code: DEMO01)');
    console.log('   └─ demo@demo-packaging.com           │ Admin');
    console.log('   └─ manager@demo-packaging.com        │ Manager');

    console.log('\n   PREMIUM CORRUGATORS (Company Code: PREMCOR)');
    console.log('   └─ ceo@premiumcorrugators.com        │ CEO/Admin');
    console.log('   └─ plant.head@premiumcorrugators.com │ Plant Head');

    console.log('\n');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
