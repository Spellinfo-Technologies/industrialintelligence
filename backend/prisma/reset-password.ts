import { PrismaClient, InternalRole } from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('🔐 Resetting Founder Password...');

    const email = 'founder@industrialintelligence.io';
    const password = 'ChangeMe123!';
    const hashedPassword = await bcryptjs.hash(password, 12);

    // First check if user exists
    const existing = await prisma.internalUser.findUnique({ where: { email } });

    if (existing) {
        // Update password
        await prisma.internalUser.update({
            where: { email },
            data: { password: hashedPassword, isActive: true },
        });
        console.log(`✅ Password reset for: ${email}`);
    } else {
        // Create new user
        await prisma.internalUser.create({
            data: {
                email,
                password: hashedPassword,
                name: 'Founder Admin',
                role: InternalRole.FOUNDER,
                isActive: true,
            },
        });
        console.log(`✅ Created new founder: ${email}`);
    }

    console.log(`\n📝 Login Credentials:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
}

main()
    .catch((e) => { console.error('❌ Error:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
