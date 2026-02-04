require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function cleanupUsers() {
    const client = await pool.connect();

    try {
        console.log('🧹 Cleaning up test users...\n');

        // Users to remove
        const usersToRemove = [
            { username: 'alice', email: 'team@eduflow.com' },
            { username: 'bob', email: 'team@eduflow.com' },
            { username: 'charlie', email: 'team@eduflow.com' },
            { username: 'alice_counselor', email: 'counselor@eduflow.com' },
            { username: 'bob_counselor', email: 'counselor@eduflow.com' },
            { username: 'owner', email: 'owner@eduflow.com' },
        ];

        console.log('📝 Removing users:');
        for (const user of usersToRemove) {
            const result = await client.query(`
                DELETE FROM "User" 
                WHERE username = $1 AND email = $2
                RETURNING username, email
            `, [user.username, user.email]);

            if (result.rowCount > 0) {
                console.log(`  ✓ Removed: ${user.username} (${user.email})`);
            } else {
                console.log(`  ⏭️  Not found: ${user.username} (${user.email})`);
            }
        }

        // Show remaining users
        const remainingUsers = await client.query(`
            SELECT username, name, email, role, "createdAt"
            FROM "User"
            ORDER BY role, username
        `);

        console.log('\n👥 Remaining Users:');
        console.log('='.repeat(100));
        console.log('Username'.padEnd(20) + 'Name'.padEnd(25) + 'Email'.padEnd(35) + 'Role');
        console.log('-'.repeat(100));
        remainingUsers.rows.forEach(u => {
            console.log(
                u.username.padEnd(20) +
                (u.name || '').padEnd(25) +
                u.email.padEnd(35) +
                u.role
            );
        });
        console.log('='.repeat(100));

        console.log('\n✅ Cleanup complete!');
        console.log(`\n📊 Total users remaining: ${remainingUsers.rowCount}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

cleanupUsers();
