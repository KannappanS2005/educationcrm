require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function finalCheck() {
    const client = await pool.connect();

    try {
        console.log('🔍 FINAL SYSTEM CHECK\n');
        console.log('='.repeat(100));

        // 1. Check database structure
        console.log('\n1️⃣ Database Structure:');
        const structure = await client.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'User'
            ORDER BY ordinal_position
        `);

        structure.rows.forEach(col => {
            console.log(`  ${col.column_name.padEnd(20)} ${col.data_type.padEnd(30)} ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'}`);
        });

        // 2. Check constraints
        console.log('\n2️⃣ Constraints:');
        const constraints = await client.query(`
            SELECT conname, pg_get_constraintdef(oid) as definition
            FROM pg_constraint
            WHERE conrelid = '"User"'::regclass
        `);

        constraints.rows.forEach(c => {
            console.log(`  ${c.conname}: ${c.definition}`);
        });

        // 3. Check indexes
        console.log('\n3️⃣ Indexes:');
        const indexes = await client.query(`
            SELECT indexname
            FROM pg_indexes
            WHERE tablename = 'User'
        `);

        indexes.rows.forEach(idx => {
            console.log(`  ${idx.indexname}`);
        });

        // 4. Test users
        console.log('\n4️⃣ Test Users for Login:');
        console.log('='.repeat(100));

        const testUsers = [
            { username: 'owner', email: 'owner@eduflow.com', role: 'OWNER' },
            { username: 'admin', email: 'admin@eduflow.com', role: 'ADMIN' },
            { username: 'bob_counselor', email: 'counselor@eduflow.com', role: 'COUNSELOR' },
            { username: 'alice_counselor', email: 'counselor@eduflow.com', role: 'COUNSELOR' },
        ];

        for (const test of testUsers) {
            const user = await client.query(`
                SELECT id, username, name, email, role
                FROM "User"
                WHERE username = $1 AND email = $2 AND role = $3
            `, [test.username, test.email, test.role]);

            if (user.rows.length > 0) {
                const u = user.rows[0];
                console.log(`✅ ${test.username.padEnd(20)} | ${test.email.padEnd(30)} | ${test.role}`);
            } else {
                console.log(`❌ ${test.username.padEnd(20)} | ${test.email.padEnd(30)} | ${test.role} - NOT FOUND`);
            }
        }

        console.log('\n='.repeat(100));
        console.log('\n✅ System check complete!\n');
        console.log('📝 To login, use:');
        console.log('   Username: bob_counselor');
        console.log('   Email: counselor@eduflow.com');
        console.log('   Password: password123');
        console.log('   Role: COUNSELOR (select from dropdown)\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

finalCheck();
