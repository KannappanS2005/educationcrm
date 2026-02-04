require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function updateUsernames() {
    const client = await pool.connect();

    try {
        console.log('✏️  Updating usernames to match names...\n');

        const updates = [
            { oldUsername: 'admin', newUsername: 'bob_admin', email: 'admin@eduflow.com' },
            { oldUsername: 'counselor', newUsername: 'charlie_counselor', email: 'counselor@eduflow.com' },
            { oldUsername: 'faculty', newUsername: 'dave_faculty', email: 'faculty@eduflow.com' },
            { oldUsername: 'fees', newUsername: 'eve_feemarketing', email: 'fees@eduflow.com' },
        ];

        for (const update of updates) {
            const result = await client.query(`
                UPDATE "User"
                SET username = $1
                WHERE username = $2 AND email = $3
                RETURNING username, name, email
            `, [update.newUsername, update.oldUsername, update.email]);

            if (result.rowCount > 0) {
                const user = result.rows[0];
                console.log(`✓ Updated: ${update.oldUsername} → ${update.newUsername} (${user.name})`);
            }
        }

        // Show all users
        const allUsers = await client.query(`
            SELECT username, name, email, role
            FROM "User"
            ORDER BY role, username
        `);

        console.log('\n👥 All Users:');
        console.log('='.repeat(100));
        console.log('Username'.padEnd(25) + 'Name'.padEnd(25) + 'Email'.padEnd(35) + 'Role');
        console.log('-'.repeat(100));
        allUsers.rows.forEach(u => {
            console.log(
                u.username.padEnd(25) +
                (u.name || '').padEnd(25) +
                u.email.padEnd(35) +
                u.role
            );
        });
        console.log('='.repeat(100));

        console.log('\n✅ Usernames updated!');
        console.log('\n📝 Login credentials:');
        console.log('  Admin: bob_admin / admin@eduflow.com / password123');
        console.log('  Counselor: charlie_counselor / counselor@eduflow.com / password123');
        console.log('  Faculty: dave_faculty / faculty@eduflow.com / password123');
        console.log('  Fee Marketing: eve_feemarketing / fees@eduflow.com / password123');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

updateUsernames();
