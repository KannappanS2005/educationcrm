require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function fixConstraints() {
    const client = await pool.connect();

    try {
        console.log('🔧 Fixing database constraints...\n');

        // Drop old email unique constraint if it exists
        await client.query(`
            ALTER TABLE "User" 
            DROP CONSTRAINT IF EXISTS "User_email_key"
        `);
        console.log('✓ Removed old email unique constraint');

        // Ensure the composite unique constraint exists
        await client.query(`
            DO $$ 
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint 
                    WHERE conname = 'User_username_email_role_key'
                ) THEN
                    ALTER TABLE "User" 
                    ADD CONSTRAINT "User_username_email_role_key" 
                    UNIQUE (username, email, role);
                END IF;
            END $$;
        `);
        console.log('✓ Ensured composite unique constraint exists');

        console.log('\n✅ Database constraints fixed!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

fixConstraints();
