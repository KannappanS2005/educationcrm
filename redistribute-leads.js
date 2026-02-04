require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function redistributeLeads() {
    const client = await pool.connect();

    try {
        console.log('🔄 Redistributing leads across 4 courses...\n');

        // Get the 4 main course IDs
        const courses = await client.query(`
            SELECT id, name, code 
            FROM "Course" 
            WHERE code IN ('FS-101', 'DS-202', 'JV-303', 'GD-404')
            ORDER BY code
        `);

        console.log('📚 4 Main Courses:');
        courses.rows.forEach(c => console.log(`  - ${c.name} (${c.code})`));

        // Get all leads
        const leadCount = await client.query(`SELECT COUNT(*) as count FROM "Lead"`);
        const total = parseInt(leadCount.rows[0].count);
        const perCourse = Math.ceil(total / 4);

        console.log(`\n🔄 Distributing ${total} leads evenly (~${perCourse} per course)...\n`);

        // Reset all leads first
        await client.query(`UPDATE "Lead" SET "interestedCourseId" = NULL`);

        // Distribute evenly
        for (let i = 0; i < courses.rows.length; i++) {
            const course = courses.rows[i];

            await client.query(`
                UPDATE "Lead" 
                SET "interestedCourseId" = $1
                WHERE id IN (
                    SELECT id FROM "Lead" 
                    WHERE "interestedCourseId" IS NULL
                    ORDER BY "createdAt"
                    LIMIT $2
                )
            `, [course.id, perCourse]);

            console.log(`  ✓ ${course.name}: assigned`);
        }

        // Show final distribution
        const distribution = await client.query(`
            SELECT 
                c.name,
                c.code,
                COUNT(l.id) as leads
            FROM "Course" c
            LEFT JOIN "Lead" l ON l."interestedCourseId" = c.id
            GROUP BY c.name, c.code
            ORDER BY c.name
        `);

        console.log('\n📊 Final Distribution:');
        distribution.rows.forEach(row => {
            console.log(`  ${row.name} (${row.code}): ${row.leads} leads`);
        });

        console.log('\n✅ Done! Refresh your dashboard to see all courses with leads.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

redistributeLeads();
