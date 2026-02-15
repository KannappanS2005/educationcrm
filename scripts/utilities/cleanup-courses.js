require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function cleanup() {
    const client = await pool.connect();

    try {
        console.log('🔄 Cleaning up courses...\n');

        // Get Graphical Design course ID
        const graphicalCourse = await client.query(`
            SELECT id FROM "Course" WHERE code = 'GD-404'
        `);
        const graphicalId = graphicalCourse.rows[0].id;

        // Move all Digital Marketing leads to Graphical Design
        const movedLeads = await client.query(`
            UPDATE "Lead" 
            SET "interestedCourseId" = $1
            WHERE "interestedCourseId" IN (
                SELECT id FROM "Course" WHERE code IN ('DM-303', 'DM-505')
            )
            RETURNING id
        `, [graphicalId]);
        console.log(`✓ Moved ${movedLeads.rowCount} leads from Digital Marketing → Graphical Design`);

        // Move all Digital Marketing students to Graphical Design
        const movedStudents = await client.query(`
            UPDATE "Student" 
            SET "courseId" = $1
            WHERE "courseId" IN (
                SELECT id FROM "Course" WHERE code IN ('DM-303', 'DM-505')
            )
            RETURNING id
        `, [graphicalId]);
        console.log(`✓ Moved ${movedStudents.rowCount} students from Digital Marketing → Graphical Design`);

        // Delete Digital Marketing courses
        await client.query(`
            DELETE FROM "Course" WHERE code IN ('DM-303', 'DM-505')
        `);
        console.log('✓ Deleted Digital Marketing courses');

        // Show final courses
        const courses = await client.query(`
            SELECT 
                c.name,
                c.code,
                COUNT(DISTINCT l.id) as leads,
                COUNT(DISTINCT s.id) as students
            FROM "Course" c
            LEFT JOIN "Lead" l ON l."interestedCourseId" = c.id
            LEFT JOIN "Student" s ON s."courseId" = c.id
            GROUP BY c.name, c.code
            ORDER BY c.name
        `);

        console.log('\n📚 Final Courses:');
        courses.rows.forEach(row => {
            console.log(`  ${row.name} (${row.code}): ${row.leads} leads, ${row.students} students`);
        });

        console.log('\n✅ Done! Digital Marketing removed, all data moved to Graphical Design.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

cleanup();
