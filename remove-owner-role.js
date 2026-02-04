require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function removeOwnerRole() {
    const client = await pool.connect();

    try {
        console.log('🗑️  Removing OWNER role...\n');

        // 1. Check if any users have OWNER role
        const ownerUsers = await client.query(`
            SELECT username, email FROM "User" WHERE role = 'OWNER'
        `);

        if (ownerUsers.rows.length > 0) {
            console.log('📝 Converting OWNER users to ADMIN:');
            ownerUsers.rows.forEach(u => {
                console.log(`  - ${u.username} (${u.email})`);
            });

            // Convert all OWNER users to ADMIN
            await client.query(`
                UPDATE "User" 
                SET role = 'ADMIN' 
                WHERE role = 'OWNER'
            `);
            console.log('✅ Converted all OWNER users to ADMIN\n');
        } else {
            console.log('ℹ️  No OWNER users found\n');
        }

        // 2. Show all users
        const allUsers = await client.query(`
            SELECT username, email, role 
            FROM "User" 
            ORDER BY role, username
        `);

        console.log('👥 All Users:');
        console.log('='.repeat(80));
        console.log('Username'.padEnd(25) + 'Email'.padEnd(35) + 'Role');
        console.log('-'.repeat(80));
        allUsers.rows.forEach(u => {
            console.log(u.username.padEnd(25) + u.email.padEnd(35) + u.role);
        });
        console.log('='.repeat(80));

        console.log('\n✅ OWNER role removed successfully!');
        console.log('\n📝 Now run: npx prisma migrate dev --name remove_owner_role');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

removeOwnerRole();
