// Simple script to check database connection and leads data
// Uses direct PostgreSQL connection to avoid Prisma 7 configuration issues

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';

async function checkDatabase() {
    const pool = new Pool({ connectionString });

    try {
        console.log('🔍 Connecting to PostgreSQL database...');
        console.log(`📍 Database: eduflowcrm at localhost:5432\n`);

        // Test connection
        await pool.query('SELECT NOW()');
        console.log('✅ Database connection successful!\n');

        // Count leads
        const countResult = await pool.query('SELECT COUNT(*) as total FROM "Lead"');
        const totalLeads = parseInt(countResult.rows[0].total);

        console.log(`📊 Total leads in database: ${totalLeads}\n`);

        if (totalLeads > 0) {
            // Get recent leads
            const leadsResult = await pool.query(`
                SELECT id, name, phone, email, status, source, "createdAt"
                FROM "Lead"
                ORDER BY "createdAt" DESC
                LIMIT 10
            `);

            console.log('📋 Recent leads:');
            console.log('================');
            leadsResult.rows.forEach((lead, index) => {
                console.log(`\n${index + 1}. ${lead.name}`);
                console.log(`   Phone: ${lead.phone}`);
                console.log(`   Email: ${lead.email || 'N/A'}`);
                console.log(`   Status: ${lead.status}`);
                console.log(`   Source: ${lead.source}`);
                console.log(`   Created: ${new Date(lead.createdAt).toLocaleString()}`);
            });

            // Count by status
            const statusResult = await pool.query(`
                SELECT status, COUNT(*) as count
                FROM "Lead"
                GROUP BY status
                ORDER BY count DESC
            `);

            console.log('\n\n📈 Leads by status:');
            console.log('==================');
            statusResult.rows.forEach(row => {
                console.log(`${row.status}: ${row.count}`);
            });

        } else {
            console.log('⚠️  No leads found in database!');
            console.log('\n🔍 Possible reasons:');
            console.log('1. Google Sheets sync has not been run yet');
            console.log('2. Database was recently reset/cleared');
            console.log('3. Data is being written to a different database');
            console.log('\n💡 To sync leads:');
            console.log('   - Go to the Leads page in your app');
            console.log('   - Click the "Sync from Google Sheets" button');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\n🔧 Troubleshooting:');
        console.error('1. Check if PostgreSQL is running');
        console.error('2. Verify DATABASE_URL in .env file');
        console.error('3. Ensure database "eduflowcrm" exists');
        console.error('4. Check username/password are correct');
    } finally {
        await pool.end();
    }
}

checkDatabase();
