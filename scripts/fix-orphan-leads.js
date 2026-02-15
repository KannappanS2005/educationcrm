
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Reverting orphan leads (Status=STUDENT but no Student record) to CONTACTED...');

    const orphanLeads = await prisma.lead.findMany({
        where: {
            status: 'STUDENT',
            student: {
                is: null
            }
        }
    });

    if (orphanLeads.length === 0) {
        console.log('No orphan leads found.');
        return;
    }

    console.log(`Found ${orphanLeads.length} leads. Updating...`);

    const result = await prisma.lead.updateMany({
        where: {
            status: 'STUDENT',
            student: {
                is: null
            }
        },
        data: {
            status: 'CONTACTED'
        }
    });

    console.log(`Updated ${result.count} leads to CONTACTED status.`);
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
