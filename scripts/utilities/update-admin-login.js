// Update admin user's last login time to now
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function updateAdminLastLogin() {
    try {
        console.log('🔄 Updating admin last login time...\n');

        const admin = await prisma.user.update({
            where: { email: 'admin@eduflow.com' },
            data: { lastLoginAt: new Date() }
        });

        console.log('✅ Updated admin last login time!');
        console.log(`   Last Login: ${admin.lastLoginAt}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

updateAdminLastLogin();
