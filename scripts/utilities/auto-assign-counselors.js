// Auto-assign counselors to leads without counselors
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function autoAssignCounselors() {
    try {
        console.log('🔄 Auto-assigning counselors to leads...\n');

        // Get all counselors
        const counselors = await prisma.user.findMany({
            where: { role: 'COUNSELOR' }
        });

        if (counselors.length === 0) {
            console.log('❌ No counselors found in the system');
            return;
        }

        console.log(`✅ Found ${counselors.length} counselors`);

        // Get all NEW leads without counselors
        const leadsWithoutCounselor = await prisma.lead.findMany({
            where: {
                counselorId: null,
                status: 'NEW'
            }
        });

        console.log(`📝 Found ${leadsWithoutCounselor.length} NEW leads without counselors\n`);

        if (leadsWithoutCounselor.length === 0) {
            console.log('✅ All NEW leads already have counselors!');
            return;
        }

        // Round-robin assignment
        let counselorIndex = 0;
        for (const lead of leadsWithoutCounselor) {
            const counselor = counselors[counselorIndex];

            await prisma.lead.update({
                where: { id: lead.id },
                data: { counselorId: counselor.id }
            });

            console.log(`  ✅ Assigned ${lead.name} → ${counselor.name}`);

            // Move to next counselor (round-robin)
            counselorIndex = (counselorIndex + 1) % counselors.length;
        }

        console.log(`\n✅ Successfully assigned ${leadsWithoutCounselor.length} leads!`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

autoAssignCounselors();
