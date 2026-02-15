require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function checkUsers() {
    const client = await pool.connect();

    try {
        console.log('🔍 Checking users in database...\n');

        // Get all users
        const users = await client.query(`
            SELECT username, email, role, "passwordHash"
            FROM "User"
            ORDER BY role, username
        `);

        console.log('👥 Users in database:');
        console.log('='.repeat(80));

        for (const user of users.rows) {
            console.log(`\nUsername: ${user.username}`);
            console.log(`Email: ${user.email}`);
            console.log(`Role: ${user.role}`);

            // Test password
            const isValid = await bcrypt.compare('password123', user.passwordHash);
            console.log(`Password 'password123': ${isValid ? '✅ VALID' : '❌ INVALID'}`);
        }

        console.log('\n' + '='.repeat(80));
        console.log('\n📝 To login as Owner, use:');
        console.log('  Username: owner');
        console.log('  Email: owner@eduflow.com');
        console.log('  Password: password123');
        console.log('  Role: OWNER (select from dropdown)');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

checkUsers();
