require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function removeAllEmailConstraints() {
    const client = await pool.connect();

    try {
        console.log('🔍 Finding all constraints on User table...\n');

        // Find all constraints
        const constraints = await client.query(`
            SELECT conname, contype
            FROM pg_constraint
            WHERE conrelid = '"User"'::regclass
        `);

        console.log('Current constraints:');
        constraints.rows.forEach(c => {
            console.log(`  - ${c.conname} (${c.contype})`);
        });

        // Drop all unique constraints on email
        const emailConstraints = await client.query(`
            SELECT conname
            FROM pg_constraint
            WHERE conrelid = '"User"'::regclass
            AND contype = 'u'
            AND conname LIKE '%email%'
        `);

        console.log('\n🗑️  Removing email-related unique constraints...');
        for (const constraint of emailConstraints.rows) {
            await client.query(`ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "${constraint.conname}"`);
            console.log(`✓ Removed: ${constraint.conname}`);
        }

        console.log('\n✅ All email constraints removed!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

removeAllEmailConstraints();
