require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function setupProperUsers() {
    const client = await pool.connect();

    try {
        console.log('👥 Setting up proper user structure...\n');

        const passwordHash = await bcrypt.hash('password123', 10);

        // Create 2 counselors with SAME email but different usernames
        const counselors = [
            { username: 'bob_counselor', name: 'Bob Smith', email: 'counselor@eduflow.com', role: 'COUNSELOR' },
            { username: 'alice_counselor', name: 'Alice Johnson', email: 'counselor@eduflow.com', role: 'COUNSELOR' },
        ];

        for (const user of counselors) {
            const existing = await client.query(`
                SELECT id FROM "User" 
                WHERE username = $1 AND email = $2 AND role = $3
            `, [user.username, user.email, user.role]);

            if (existing.rows.length === 0) {
                const result = await client.query(`
                    INSERT INTO "User" (id, username, name, email, "passwordHash", role, "createdAt", "updatedAt")
                    VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
                    RETURNING id
                `, [user.username, user.name, user.email, passwordHash, user.role]);

                console.log(`✓ Created: ${user.username} (${user.name})`);

                // Assign 25 leads to each counselor
                const userId = result.rows[0].id;
                const assigned = await client.query(`
                    UPDATE "Lead"
                    SET "counselorId" = $1
                    WHERE id IN (
                        SELECT id FROM "Lead"
                        WHERE "counselorId" IS NULL OR "counselorId" NOT IN (
                            SELECT id FROM "User" WHERE username LIKE '%_counselor'
                        )
                        ORDER BY "createdAt"
                        LIMIT 25
                    )
                    RETURNING id
                `, [userId]);

                console.log(`  → Assigned ${assigned.rowCount} leads to ${user.username}`);
            } else {
                console.log(`⏭️  ${user.username} already exists`);
            }
        }

        // Show final user list
        const users = await client.query(`
            SELECT username, name, email, role,
                   (SELECT COUNT(*) FROM "Lead" WHERE "counselorId" = "User".id) as lead_count
            FROM "User"
            ORDER BY role, username
        `);

        console.log('\n📋 All Users:');
        console.log('='.repeat(100));
        console.log('Username'.padEnd(20) + ' | ' + 'Name'.padEnd(20) + ' | ' + 'Email'.padEnd(30) + ' | ' + 'Leads');
        console.log('='.repeat(100));
        users.rows.forEach(u => {
            console.log(`${u.username.padEnd(20)} | ${(u.name || '').padEnd(20)} | ${u.email.padEnd(30)} | ${u.lead_count}`);
        });
        console.log('='.repeat(100));

        console.log('\n✅ Setup complete!');
        console.log('\n📝 Login as Bob (Counselor):');
        console.log('  Username: bob_counselor');
        console.log('  Email: counselor@eduflow.com');
        console.log('  Password: password123');
        console.log('  Role: Counselor');
        console.log('  → Will see only his 25 assigned leads');

        console.log('\n📝 Login as Alice (Counselor):');
        console.log('  Username: alice_counselor');
        console.log('  Email: counselor@eduflow.com');
        console.log('  Password: password123');
        console.log('  Role: Counselor');
        console.log('  → Will see only her 25 assigned leads');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

setupProperUsers();
