
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({});

async function main() {
    console.log('Fetching counselors...');
    const counselors = await prisma.user.findMany({
        where: { role: 'COUNSELOR' }
    });

    if (counselors.length === 0) {
        console.log('No counselors found.');
        return;
    }

    for (const counselor of counselors) {
        console.log(`\nChecking for counselor: ${counselor.name} (${counselor.email}) ID: ${counselor.id}`);

        // Fetch students linked to this counselor's leads
        const students = await prisma.student.findMany({
            where: {
                lead: {
                    counselorId: counselor.id
                }
            },
            include: {
                lead: true
            },
            orderBy: {
                enrollmentDate: 'desc'
            },
            take: 5
        });

        console.log(`Found ${students.length} students for this counselor.`);

        students.forEach(s => {
            console.log(`- Student ID: ${s.id}, Lead ID: ${s.leadId}, Name: ${s.lead.name}`);
            console.log(`  Handed Over: ${s.handedOver}`);
            console.log(`  Lead Counselor ID: ${s.lead.counselorId}`);
            console.log(`  Match? ${s.lead.counselorId === counselor.id}`);
        });
    }
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
