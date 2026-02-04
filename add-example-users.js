require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function addExampleUsers() {
    const client = await pool.connect();

    try {
        console.log('👥 Adding example users with shared email...\n');

        const passwordHash = await bcrypt.hash('password123', 10);
        const sharedEmail = 'team@eduflow.com';

        // Add multiple counselors with same email but different usernames
        const users = [
            { username: 'bob', name: 'Bob Smith', role: 'COUNSELOR' },
            { username: 'alice', name: 'Alice Johnson', role: 'COUNSELOR' },
            { username: 'charlie', name: 'Charlie Brown', role: 'COUNSELOR' },
        ];

        for (const user of users) {
            // Check if user already exists
            const existing = await client.query(`
                SELECT id FROM "User" 
                WHERE username = $1 AND email = $2 AND role = $3
            `, [user.username, sharedEmail, user.role]);

            if (existing.rows.length === 0) {
                await client.query(`
                    INSERT INTO "User" (id, username, name, email, "passwordHash", role, "createdAt", "updatedAt")
                    VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
                `, [user.username, user.name, sharedEmail, passwordHash, user.role]);

                console.log(`✓ Added: ${user.username} (${user.name}) - ${sharedEmail} [${user.role}]`);
            } else {
                console.log(`⏭️  Skipped: ${user.username} (already exists)`);
            }
        }

        // Show all users
        const allUsers = await client.query(`
            SELECT username, name, email, role 
            FROM "User" 
            ORDER BY email, role, username
        `);

        console.log('\n📋 All Users in Database:');
        console.log('='.repeat(90));
        console.log('Username'.padEnd(15) + ' | ' + 'Name'.padEnd(20) + ' | ' + 'Email'.padEnd(25) + ' | ' + 'Role');
        console.log('='.repeat(90));
        allUsers.rows.forEach(u => {
            console.log(`${u.username.padEnd(15)} | ${(u.name || '').padEnd(20)} | ${u.email.padEnd(25)} | ${u.role}`);
        });
        console.log('='.repeat(90));

        console.log('\n✅ Example users ready!');
        console.log('\n📝 Login as Bob:');
        console.log('  Username: bob');
        console.log('  Email: team@eduflow.com');
        console.log('  Password: password123');
        console.log('  Role: Counselor');
        console.log('\n📝 Login as Alice:');
        console.log('  Username: alice');
        console.log('  Email: team@eduflow.com');
        console.log('  Password: password123');
        console.log('  Role: Counselor');
        console.log('\n  👉 Each will see their own dashboard with their assigned leads!');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

addExampleUsers();
