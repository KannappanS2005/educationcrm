require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function dropEmailIndex() {
    const client = await pool.connect();

    try {
        console.log('🗑️  Dropping email unique index...\n');

        await client.query(`DROP INDEX IF EXISTS "User_email_key"`);
        console.log('✓ Dropped User_email_key index');

        console.log('\n✅ Email is no longer unique!');
        console.log('   Multiple users can now share the same email.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

dropEmailIndex();
