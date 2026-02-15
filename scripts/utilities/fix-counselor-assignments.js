// Fix leads that are assigned to non-counselor users
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });

async function fixCounselorAssignments() {
    try {
        console.log('🔧 Fixing incorrect counselor assignments...\n');

        // Find all leads assigned to non-counselor users
        const wrongAssignments = await pool.query(`
            SELECT 
                l.id as lead_id,
                l.name as lead_name,
                u.name as assigned_to,
                u.role as assigned_role
            FROM "Lead" l
            INNER JOIN "User" u ON l."counselorId" = u.id
            WHERE u.role != 'COUNSELOR'
        `);

        console.log(`⚠️  Found ${wrongAssignments.rows.length} leads with incorrect assignments\n`);

        if (wrongAssignments.rows.length === 0) {
            console.log('✅ No fixes needed!');
            return;
        }

        wrongAssignments.rows.forEach(row => {
            console.log(`  ❌ ${row.lead_name} → ${row.assigned_to} (${row.assigned_role})`);
        });

        // Set these leads to NULL (unassigned)
        const result = await pool.query(`
            UPDATE "Lead" l
            SET "counselorId" = NULL
            FROM "User" u
            WHERE l."counselorId" = u.id
            AND u.role != 'COUNSELOR'
            RETURNING l.id, l.name
        `);

        console.log(`\n✅ Fixed ${result.rows.length} leads - set to UNASSIGNED`);
        result.rows.forEach(row => {
            console.log(`  ✓ ${row.name}`);
        });

        console.log('\n💡 These leads now need to be assigned to actual counselors');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

fixCounselorAssignments();
