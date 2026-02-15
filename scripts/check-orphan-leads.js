
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Checking for orphan leads (Status=STUDENT but no Student record)...');

    const orphanLeads = await prisma.lead.findMany({
        where: {
            status: 'STUDENT',
            student: {
                is: null
            }
        },
        include: {
            counselor: true
        }
    });

    if (orphanLeads.length === 0) {
        console.log('No orphan leads found. Hypothesis incorrect?');
    } else {
        console.log(`Found ${orphanLeads.length} orphan leads:`);
        orphanLeads.forEach(l => {
            console.log(`- Lead: ${l.name} (${l.id})`);
            console.log(`  Counselor: ${l.counselor?.name}`);
            console.log(`  Updated At: ${l.updatedAt}`);
        });
    }
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
