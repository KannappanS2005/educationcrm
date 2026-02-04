require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function debugAuth() {
    const client = await pool.connect();

    try {
        console.log('🔍 DEBUGGING AUTHENTICATION SYSTEM\n');
        console.log('='.repeat(100));

        // Test credentials
        const testUsername = 'bob_counselor';
        const testEmail = 'counselor@eduflow.com';
        const testRole = 'COUNSELOR';
        const testPassword = 'password123';

        console.log('\n📝 Testing Login Credentials:');
        console.log(`  Username: ${testUsername}`);
        console.log(`  Email: ${testEmail}`);
        console.log(`  Role: ${testRole}`);
        console.log(`  Password: ${testPassword}`);

        // Check if user exists
        console.log('\n1️⃣ Checking if user exists in database...');
        const userCheck = await client.query(`
            SELECT id, username, email, role, "passwordHash"
            FROM "User"
            WHERE username = $1 AND email = $2 AND role = $3
        `, [testUsername, testEmail, testRole]);

        if (userCheck.rows.length === 0) {
            console.log('❌ USER NOT FOUND!');
            console.log('\n   Searching for similar users...');

            const similarUsers = await client.query(`
                SELECT username, email, role
                FROM "User"
                WHERE username LIKE $1 OR email = $2
            `, [`%${testUsername}%`, testEmail]);

            if (similarUsers.rows.length > 0) {
                console.log('   Found similar users:');
                similarUsers.rows.forEach(u => {
                    console.log(`     - ${u.username} | ${u.email} | ${u.role}`);
                });
            } else {
                console.log('   No similar users found.');
            }
        } else {
            console.log('✅ User found!');
            const user = userCheck.rows[0];
            console.log(`   ID: ${user.id}`);
            console.log(`   Username: ${user.username}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role}`);

            // Check password
            console.log('\n2️⃣ Checking password...');
            const isValid = await bcrypt.compare(testPassword, user.passwordHash);
            console.log(`   Password match: ${isValid ? '✅ YES' : '❌ NO'}`);

            if (!isValid) {
                console.log('\n   🔧 Resetting password to "password123"...');
                const newHash = await bcrypt.hash('password123', 10);
                await client.query(`
                    UPDATE "User"
                    SET "passwordHash" = $1
                    WHERE id = $2
                `, [newHash, user.id]);
                console.log('   ✅ Password reset complete!');
            }
        }

        // Show all users
        console.log('\n3️⃣ All Users in Database:');
        console.log('='.repeat(100));
        const allUsers = await client.query(`
            SELECT username, email, role, 
                   (SELECT COUNT(*) FROM "Lead" WHERE "counselorId" = "User".id) as leads
            FROM "User"
            ORDER BY role, username
        `);

        console.log('Username'.padEnd(25) + 'Email'.padEnd(35) + 'Role'.padEnd(15) + 'Leads');
        console.log('-'.repeat(100));
        allUsers.rows.forEach(u => {
            console.log(
                u.username.padEnd(25) +
                u.email.padEnd(35) +
                u.role.padEnd(15) +
                u.leads
            );
        });

        console.log('\n='.repeat(100));
        console.log('✅ Debug complete!\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error.stack);
    } finally {
        client.release();
        await pool.end();
    }
}

debugAuth();
