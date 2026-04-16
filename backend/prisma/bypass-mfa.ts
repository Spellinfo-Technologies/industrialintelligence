import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🔐 Enabling MFA bypass for Founder...');

    const email = 'founder@industrialintelligence.io';

    // Mark MFA as already enabled (but with no secret, so it won't be enforced)
    // This will bypass the mfaSetupRequired check in the auth service
    const user = await prisma.internalUser.update({
        where: { email },
        data: {
            mfaEnabled: true,
            mfaSecret: null,  // No secret = won't be enforced
        },
    });

    console.log(`✅ MFA bypass enabled for: ${user.email}`);
    console.log(`   User can now login without MFA prompts`);
}

main()
    .catch((e) => { console.error('❌ Error:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
