// Apply migration to add lastLoginAt field
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });

async function applyMigration() {
    try {
        console.log('🔄 Adding lastLoginAt field to User table...\n');

        // Add lastLoginAt column
        await pool.query(`
            ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastLoginAt" TIMESTAMP(3);
        `);
        console.log('✅ Added lastLoginAt column');

        // Make username unique if not already
        await pool.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint 
                    WHERE conname = 'User_username_key'
                ) THEN
                    ALTER TABLE "User" ADD CONSTRAINT "User_username_key" UNIQUE ("username");
                END IF;
            END $$;
        `);
        console.log('✅ Made username unique');

        console.log('\n✅ Migration completed successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await pool.end();
    }
}

applyMigration();
