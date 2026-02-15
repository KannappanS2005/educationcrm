// Script to clear all leads data from the database
// This will delete all leads and their associated activities

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';

async function clearLeadsData() {
    const pool = new Pool({ connectionString });

    try {
        console.log('🔍 Connecting to PostgreSQL database...\n');

        // Test connection
        await pool.query('SELECT NOW()');
        console.log('✅ Database connection successful!\n');

        // Count current leads
        const countBefore = await pool.query('SELECT COUNT(*) as total FROM "Lead"');
        const totalBefore = parseInt(countBefore.rows[0].total);

        console.log(`📊 Current leads in database: ${totalBefore}\n`);

        if (totalBefore === 0) {
            console.log('ℹ️  Database is already empty. No leads to delete.\n');
            return;
        }

        console.log('⚠️  WARNING: This will delete ALL leads, students, payments, and activities!');
        console.log('🗑️  Deleting all data...\n');

        // Delete in correct order to respect foreign key constraints:
        // 1. Payments (references Student)
        const paymentsResult = await pool.query('DELETE FROM "Payment" RETURNING id');
        console.log(`✅ Deleted ${paymentsResult.rowCount} payments`);

        // 2. Students (references Lead)
        const studentsResult = await pool.query('DELETE FROM "Student" RETURNING id');
        console.log(`✅ Deleted ${studentsResult.rowCount} students`);

        // 3. Lead Activities (references Lead)
        const activitiesResult = await pool.query('DELETE FROM "LeadActivity" RETURNING id');
        console.log(`✅ Deleted ${activitiesResult.rowCount} lead activities`);

        // 4. Leads (now safe to delete)
        const leadsResult = await pool.query('DELETE FROM "Lead" RETURNING id');
        console.log(`✅ Deleted ${leadsResult.rowCount} leads\n`);

        // Verify deletion
        const countAfter = await pool.query('SELECT COUNT(*) as total FROM "Lead"');
        const totalAfter = parseInt(countAfter.rows[0].total);

        console.log('📊 Final count:');
        console.log(`   Leads: ${totalAfter}`);
        console.log('\n✨ Database cleared successfully!\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\n🔧 Full error:', error);
    } finally {
        await pool.end();
    }
}

clearLeadsData();
