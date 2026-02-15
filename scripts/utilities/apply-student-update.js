// Apply migration to update Student schema
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });

async function applyMigration() {
    try {
        console.log('🔄 Updating Student table schema...\n');

        // Add createdAt column
        await pool.query(`
            ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
        `);
        console.log('✅ Added createdAt column');

        // Add facultyId column
        await pool.query(`
            ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "facultyId" TEXT;
        `);
        console.log('✅ Added facultyId column');

        // Add foreign key constraint if it doesn't exist
        // Note: Checking for constraint existence is a bit complex in pure SQL, so we'll wrap in a block
        await pool.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint 
                    WHERE conname = 'Student_facultyId_fkey'
                ) THEN
                    ALTER TABLE "Student" 
                    ADD CONSTRAINT "Student_facultyId_fkey" 
                    FOREIGN KEY ("facultyId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
                END IF;
            END $$;
        `);
        console.log('✅ Added foreign key constraint for faculty');

        console.log('\n✅ Migration completed successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await pool.end();
    }
}

applyMigration();
