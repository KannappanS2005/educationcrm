const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkLeads() {
    try {
        console.log('🔍 Checking database connection...\n');

        // Count total leads
        const totalLeads = await prisma.lead.count();
        console.log(`📊 Total leads in database: ${totalLeads}\n`);

        if (totalLeads > 0) {
            // Get sample leads
            const leads = await prisma.lead.findMany({
                take: 10,
                select: {
                    id: true,
                    name: true,
                    phone: true,
                    email: true,
                    status: true,
                    source: true,
                    createdAt: true,
                },
                orderBy: {
                    createdAt: 'desc'
                }
            });

            console.log('📋 Recent leads:');
            console.log('================');
            leads.forEach((lead, index) => {
                console.log(`\n${index + 1}. ${lead.name}`);
                console.log(`   Phone: ${lead.phone}`);
                console.log(`   Email: ${lead.email || 'N/A'}`);
                console.log(`   Status: ${lead.status}`);
                console.log(`   Source: ${lead.source}`);
                console.log(`   Created: ${lead.createdAt.toLocaleString()}`);
            });

            // Count by status
            console.log('\n\n📈 Leads by status:');
            console.log('==================');
            const statuses = ['NEW', 'CONTACTED', 'DEMO', 'STUDENT', 'LOST'];
            for (const status of statuses) {
                const count = await prisma.lead.count({
                    where: { status }
                });
                console.log(`${status}: ${count}`);
            }
        } else {
            console.log('⚠️  No leads found in database!');
            console.log('\nThis could mean:');
            console.log('1. Data is not being saved to PostgreSQL');
            console.log('2. Google Sheets sync is not working');
            console.log('3. Database was reset/cleared');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\nFull error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkLeads();
