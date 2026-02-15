// Reset admin password to a known value
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcryptjs');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function resetAdminPassword() {
    try {
        console.log('🔐 Resetting admin password...\n');

        // New password
        const newPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update admin user
        const admin = await prisma.user.update({
            where: { email: 'admin@eduflow.com' },
            data: { passwordHash: hashedPassword }
        });

        console.log('✅ Admin password reset successfully!\n');
        console.log('📝 Login credentials:');
        console.log('='.repeat(50));
        console.log(`Email: admin@eduflow.com`);
        console.log(`Password: ${newPassword}`);
        console.log('='.repeat(50));
        console.log('\n💡 Go to http://localhost:3000 and login with these credentials');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

resetAdminPassword();
