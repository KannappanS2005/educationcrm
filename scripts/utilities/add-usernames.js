require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function addUsernames() {
    const client = await pool.connect();

    try {
        console.log('🔄 Adding username column...\n');

        // Add username column with default value
        await client.query(`
            ALTER TABLE "User" 
            ADD COLUMN IF NOT EXISTS username VARCHAR(255) DEFAULT 'user'
        `);
        console.log('✓ Added username column');

        // Update existing users with usernames based on their email
        await client.query(`
            UPDATE "User" 
            SET username = SPLIT_PART(email, '@', 1)
            WHERE username = 'user' OR username IS NULL
        `);
        console.log('✓ Set usernames from email addresses');

        // Remove unique constraint from email
        await client.query(`
            ALTER TABLE "User" 
            DROP CONSTRAINT IF EXISTS "User_email_key"
        `);
        console.log('✓ Removed unique constraint from email');

        // Make username NOT NULL
        await client.query(`
            ALTER TABLE "User" 
            ALTER COLUMN username SET NOT NULL
        `);
        console.log('✓ Made username required');

        // Add unique constraint on username+email+role
        await client.query(`
            ALTER TABLE "User" 
            ADD CONSTRAINT "User_username_email_role_key" 
            UNIQUE (username, email, role)
        `);
        console.log('✓ Added unique constraint on username+email+role');

        // Show updated users
        const users = await client.query(`
            SELECT username, name, email, role 
            FROM "User" 
            ORDER BY role, username
        `);

        console.log('\n👥 Updated Users:');
        users.rows.forEach(u => {
            console.log(`  ${u.username} (${u.name}) - ${u.email} [${u.role}]`);
        });

        console.log('\n✅ Schema updated successfully!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

addUsernames();
