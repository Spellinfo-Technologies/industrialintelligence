import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database with sample data...');

    // Create industry
    const industry = await prisma.industry.upsert({
        where: { code: 'CORRUGATION' },
        update: {},
        create: {
            name: 'Corrugated Packaging',
            code: 'CORRUGATION',
            description: 'Box manufacturing, corrugators, sheet plants',
        },
    });
    console.log('✓ Created industry:', industry.name);

    // Create company
    const company = await prisma.company.upsert({
        where: { code: 'DEMO01' },
        update: {},
        create: {
            industryId: industry.id,
            name: 'Demo Packaging Ltd',
            code: 'DEMO01',
            email: 'admin@demo-packaging.com',
        },
    });
    console.log('✓ Created company:', company.name);

    // Create branch (Head Office)
    let branch = await prisma.branch.findFirst({
        where: { companyId: company.id, code: 'HO' },
    });

    if (!branch) {
        branch = await prisma.branch.create({
            data: {
                companyId: company.id,
                name: 'Head Office - Hosur',
                code: 'HO',
                type: 'plant',
                isHeadOffice: true,
            },
        });
    }
    console.log('✓ Created branch:', branch.name);

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 12);
    const user = await prisma.user.upsert({
        where: { companyId_email: { companyId: company.id, email: 'demo@demo-packaging.com' } },
        update: {},
        create: {
            companyId: company.id,
            branchId: branch.id,
            email: 'demo@demo-packaging.com',
            password: hashedPassword,
            name: 'Production Manager',
            role: 'admin',
        },
    });
    console.log('✓ Created user:', user.email);

    // Create machines (with heartbeat data)
    const now = new Date();
    const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const twentyMinAgo = new Date(now.getTime() - 20 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const machineData = [
        { code: 'COR-01', name: 'Corrugator #1', type: 'corrugator', speedUnit: 'm/min', status: 'running', currentProduct: '5-Ply Box 400x300', currentSpeed: '145', efficiency: 94, lastHeartbeat: fiveMinAgo, heartbeatStatus: 'online' },
        { code: 'FLX-01', name: 'Flexo Printer #1', type: 'flexo_printer', speedUnit: 'sph', status: 'running', currentProduct: 'ABC Pharma Carton', currentSpeed: '8500', efficiency: 88, lastHeartbeat: fiveMinAgo, heartbeatStatus: 'online' },
        { code: 'FLX-02', name: 'Flexo Printer #2', type: 'flexo_printer', speedUnit: 'sph', status: 'running', currentProduct: 'XYZ Food Box', currentSpeed: '8200', efficiency: 91, lastHeartbeat: fiveMinAgo, heartbeatStatus: 'online' },
        { code: 'DIE-01', name: 'Die Cutter #1', type: 'die_cutter', speedUnit: 'sph', status: 'running', currentProduct: 'Premium Export Box', currentSpeed: '4200', efficiency: 89, lastHeartbeat: twentyMinAgo, heartbeatStatus: 'stale' },
        { code: 'FLG-01', name: 'Folder Gluer #1', type: 'folder_gluer', speedUnit: 'sph', status: 'maintenance', efficiency: 0, lastHeartbeat: twoHoursAgo, heartbeatStatus: 'offline' },
        { code: 'STI-01', name: 'Stitcher #1', type: 'stitcher', speedUnit: 'sph', status: 'running', currentProduct: 'Heavy Duty Box', currentSpeed: '3800', efficiency: 85, lastHeartbeat: fiveMinAgo, heartbeatStatus: 'online' },
        { code: 'STI-02', name: 'Stitcher #2', type: 'stitcher', speedUnit: 'sph', status: 'idle', efficiency: 0, lastHeartbeat: null, heartbeatStatus: 'unknown' },
        { code: 'LAM-01', name: 'Laminator #1', type: 'laminator', speedUnit: 'm/min', status: 'running', currentProduct: 'Glossy Finish Box', currentSpeed: '120', efficiency: 92, lastHeartbeat: fiveMinAgo, heartbeatStatus: 'online' },
    ];

    for (const m of machineData) {
        await prisma.machine.upsert({
            where: { branchId_code: { branchId: branch.id, code: m.code } },
            update: { status: m.status, currentProduct: m.currentProduct, currentSpeed: m.currentSpeed, efficiency: m.efficiency, lastHeartbeat: m.lastHeartbeat, heartbeatStatus: m.heartbeatStatus },
            create: { branchId: branch.id, ...m },
        });
    }
    console.log('✓ Created', machineData.length, 'machines (with heartbeat data)');

    // Create production orders
    const orderData = [
        { orderNo: 'ORD-2847', customerName: 'ABC Pharmaceuticals', productName: '5-Ply Pharma Carton', quantity: 5000, dueDate: new Date(), status: 'qc_pending', progress: 95, priority: 'urgent' },
        { orderNo: 'ORD-2851', customerName: 'XYZ Foods Ltd', productName: 'Food Grade Box', quantity: 12000, dueDate: new Date(Date.now() + 86400000), status: 'in_production', progress: 45, priority: 'high' },
        { orderNo: 'ORD-2853', customerName: 'Premium Exports', productName: 'Export Shipping Box', quantity: 8500, dueDate: new Date(Date.now() + 172800000), status: 'scheduled', progress: 0, priority: 'normal' },
        { orderNo: 'ORD-2855', customerName: 'Tech Solutions', productName: 'Electronics Packaging', quantity: 3000, dueDate: new Date(Date.now() + 259200000), status: 'pending', progress: 0, priority: 'normal' },
    ];

    for (const o of orderData) {
        await prisma.productionOrder.upsert({
            where: { branchId_orderNo: { branchId: branch.id, orderNo: o.orderNo } },
            update: { status: o.status, progress: o.progress },
            create: { branchId: branch.id, ...o },
        });
    }
    console.log('✓ Created', orderData.length, 'production orders');

    // Create alerts
    const alertData = [
        { type: 'critical', category: 'machine', title: 'Folder Gluer #1: Scheduled Maintenance', detail: 'Glue pump replacement in progress', actionLabel: 'View Machine', actionLink: '/dashboard/machines' },
        { type: 'warning', category: 'material', title: 'Paper Stock BF-180 Running Low', detail: 'Only 2 days stock remaining', actionLabel: 'Create PO', actionLink: '/dashboard/materials' },
        { type: 'success', category: 'order', title: 'Order ORD-2847 Ready for QC', detail: 'Awaiting quality check approval', actionLabel: 'Approve QC', actionLink: '/dashboard/quality-control' },
    ];

    // Clear existing alerts and create new ones
    await prisma.alert.deleteMany({ where: { branchId: branch.id } });
    for (const a of alertData) {
        await prisma.alert.create({
            data: { branchId: branch.id, ...a },
        });
    }
    console.log('✓ Created', alertData.length, 'alerts');

    // Create production batches for today
    const machines = await prisma.machine.findMany({ where: { branchId: branch.id, status: 'running' } });
    const orders = await prisma.productionOrder.findMany({ where: { branchId: branch.id } });

    let totalTarget = 0;
    let totalProduced = 0;

    for (let i = 0; i < Math.min(machines.length, orders.length); i++) {
        const target = Math.floor(Math.random() * 3000) + 2000;
        const produced = Math.floor(target * (0.5 + Math.random() * 0.5));
        totalTarget += target;
        totalProduced += produced;

        await prisma.productionBatch.upsert({
            where: { branchId_batchNo: { branchId: branch.id, batchNo: `BATCH-${Date.now()}-${i}` } },
            update: {},
            create: {
                branchId: branch.id,
                batchNo: `BATCH-${Date.now()}-${i}`,
                machineId: machines[i].id,
                orderId: orders[i].id,
                productName: orders[i].productName,
                targetQty: target,
                producedQty: produced,
                rejectedQty: Math.floor(produced * 0.02),
                status: 'in_progress',
                shift: 'A',
                operator: 'Operator #' + (i + 1),
            },
        });
    }
    console.log('✓ Created production batches (Target:', totalTarget, 'Produced:', totalProduced, ')');

    console.log('\n✅ Seeding complete!\n');
    console.log('Demo credentials:');
    console.log('  Company Code: DEMO01');
    console.log('  Email: demo@demo-packaging.com');
    console.log('  Password: demo123');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
