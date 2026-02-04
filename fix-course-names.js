require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function fixCourseNames() {
    const client = await pool.connect();

    try {
        console.log('🔄 Fixing course names to match Google Form...\n');

        // Update course names to EXACTLY match Google Form
        await client.query(`UPDATE "Course" SET name = 'Full Stack' WHERE code = 'FS-101'`);
        console.log('✓ "Full Stack Web Dev" → "Full Stack"');

        await client.query(`UPDATE "Course" SET name = 'Data science' WHERE code = 'DS-202'`);
        console.log('✓ "Data Science" → "Data science"');

        await client.query(`UPDATE "Course" SET name = 'Java' WHERE code = 'JV-303'`);
        console.log('✓ Ensured "Java"');

        await client.query(`UPDATE "Course" SET name = 'Graphical Design' WHERE code = 'GD-404'`);
        console.log('✓ Ensured "Graphical Design"');

        // Show all courses
        const courses = await client.query(`
            SELECT name, code, 
                   (SELECT COUNT(*) FROM "Lead" WHERE "interestedCourseId" = "Course".id) as lead_count
            FROM "Course" 
            ORDER BY name
        `);

        console.log('\n📚 All Courses (matching Google Form):');
        courses.rows.forEach(c => {
            console.log(`  - ${c.name} (${c.code}): ${c.lead_count} leads`);
        });

        console.log('\n✅ Course names now match Google Form exactly!');
        console.log('   Refresh your dashboard.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

fixCourseNames();
