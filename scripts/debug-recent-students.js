
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

async function main() {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    try {
        console.log('Fetching last 5 students created...');

        const students = await prisma.student.findMany({
            take: 5,
            orderBy: {
                createdAt: 'desc'
            },
            include: {
                lead: {
                    include: {
                        counselor: true
                    }
                },
                course: true
            }
        });

        if (students.length === 0) {
            console.log('No students found.');
            return;
        }

        console.log(`Found ${students.length} recent students:\n`);

        students.forEach(s => {
            console.log(`[Student] ${s.lead.name}`);
            console.log(`  ID: ${s.id}`);
            console.log(`  Created: ${s.createdAt}`);
            console.log(`  Handed Over: ${s.handedOver}`);
            console.log(`  Lead Status: ${s.lead.status}`);
            console.log(`  Course: ${s.course.name}`);
            console.log(`  Counselor: ${s.lead.counselor ? `${s.lead.counselor.name} (${s.lead.counselor.id})` : 'UNASSIGNED'}`);
            console.log('---');
        });

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
