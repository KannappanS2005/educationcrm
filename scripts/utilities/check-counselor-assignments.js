// Check what users are assigned as counselors to leads
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });

async function checkCounselorAssignments() {
    try {
        console.log('🔍 Checking counselor assignments in leads...\n');

        // Get leads with their assigned counselor info
        const result = await pool.query(`
            SELECT 
                l.id as lead_id,
                l.name as lead_name,
                l.status,
                l."counselorId",
                u.name as counselor_name,
                u.email as counselor_email,
                u.role as counselor_role
            FROM "Lead" l
            LEFT JOIN "User" u ON l."counselorId" = u.id
            ORDER BY l."createdAt" DESC
            LIMIT 20
        `);

        console.log(`📊 Found ${result.rows.length} leads\n`);

        // Group by counselor role
        const byRole = result.rows.reduce((acc, row) => {
            const role = row.counselor_role || 'UNASSIGNED';
            if (!acc[role]) acc[role] = [];
            acc[role].push(row);
            return acc;
        }, {});

        console.log('📋 Leads grouped by assigned user role:\n');
        for (const [role, leads] of Object.entries(byRole)) {
            console.log(`\n${role}: ${leads.length} leads`);
            console.log('='.repeat(60));
            leads.slice(0, 5).forEach(lead => {
                console.log(`  Lead: ${lead.lead_name} (${lead.status})`);
                if (lead.counselor_name) {
                    console.log(`    Assigned to: ${lead.counselor_name} (${lead.counselor_email})`);
                } else {
                    console.log(`    Assigned to: NONE`);
                }
            });
            if (leads.length > 5) {
                console.log(`  ... and ${leads.length - 5} more`);
            }
        }

        // Check for problematic assignments
        const wrongAssignments = result.rows.filter(r =>
            r.counselor_role && r.counselor_role !== 'COUNSELOR'
        );

        if (wrongAssignments.length > 0) {
            console.log(`\n\n⚠️  PROBLEM FOUND: ${wrongAssignments.length} leads assigned to NON-COUNSELOR users!`);
            console.log('='.repeat(60));
            wrongAssignments.forEach(lead => {
                console.log(`  ❌ ${lead.lead_name} → ${lead.counselor_name} (${lead.counselor_role})`);
            });
        } else {
            console.log('\n\n✅ All counselor assignments are correct!');
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkCounselorAssignments();
