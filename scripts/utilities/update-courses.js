require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function updateCoursesAndLeads() {
    const client = await pool.connect();

    try {
        console.log('🔄 Starting course and lead updates...\n');

        // 1. Update Data Science to Data science
        await client.query(`
            UPDATE "Course" 
            SET name = 'Data science' 
            WHERE code = 'DS-202'
        `);
        console.log('✓ Updated "Data Science" → "Data science"');

        // 2. Add Digital Marketing
        await client.query(`
            INSERT INTO "Course" (id, name, code, fees, description, "facultyId")
            SELECT gen_random_uuid(), 'Digital Marketing', 'DM-505', 35000, NULL, NULL
            WHERE NOT EXISTS (SELECT 1 FROM "Course" WHERE code = 'DM-505')
        `);
        console.log('✓ Added "Digital Marketing" course');

        // 3. Get course IDs
        const courses = await client.query(`
            SELECT id, name, code FROM "Course" 
            WHERE code IN ('FS-101', 'DS-202', 'JV-303', 'GD-404', 'DM-505')
            ORDER BY name
        `);

        const courseMap = {};
        courses.rows.forEach(c => {
            courseMap[c.code] = { id: c.id, name: c.name };
        });

        console.log('\n📚 Available Courses:');
        Object.values(courseMap).forEach(c => {
            console.log(`  - ${c.name}`);
        });

        // 4. Get total lead count
        const leadCount = await client.query('SELECT COUNT(*) as count FROM "Lead"');
        const total = parseInt(leadCount.rows[0].count);
        const perCourse = Math.floor(total / 4);

        console.log(`\n🔄 Distributing ${total} leads across 4 courses...`);

        // 5. Distribute leads evenly across the 4 main courses
        const mainCourses = ['FS-101', 'DS-202', 'JV-303', 'GD-404'];

        for (let i = 0; i < mainCourses.length; i++) {
            const courseCode = mainCourses[i];
            const courseId = courseMap[courseCode].id;
            const courseName = courseMap[courseCode].name;

            if (i < 3) {
                // First 3 courses get equal share
                await client.query(`
                    UPDATE "Lead" 
                    SET "interestedCourseId" = $1
                    WHERE id IN (
                        SELECT id FROM "Lead" 
                        WHERE "interestedCourseId" IS NULL 
                           OR "interestedCourseId" NOT IN (
                               SELECT id FROM "Course" WHERE code IN ('FS-101', 'DS-202', 'JV-303', 'GD-404')
                           )
                        ORDER BY "createdAt"
                        LIMIT $2
                    )
                `, [courseId, perCourse]);
            } else {
                // Last course gets remaining leads
                await client.query(`
                    UPDATE "Lead" 
                    SET "interestedCourseId" = $1
                    WHERE "interestedCourseId" IS NULL 
                       OR "interestedCourseId" NOT IN (
                           SELECT id FROM "Course" WHERE code IN ('FS-101', 'DS-202', 'JV-303', 'GD-404')
                       )
                `, [courseId]);
            }

            console.log(`  ✓ Assigned leads to ${courseName}`);
        }

        // 6. Show final distribution
        const distribution = await client.query(`
            SELECT 
                c.name as course_name,
                COUNT(l.id) as lead_count,
                COUNT(s.id) as student_count
            FROM "Course" c
            LEFT JOIN "Lead" l ON l."interestedCourseId" = c.id
            LEFT JOIN "Student" s ON s."courseId" = c.id
            GROUP BY c.name
            ORDER BY c.name
        `);

        console.log('\n📊 Final Course Distribution:');
        distribution.rows.forEach(row => {
            console.log(`  ${row.course_name}: ${row.lead_count} leads, ${row.student_count} students`);
        });

        console.log('\n✅ All done! Refresh your dashboard to see the updated courses.');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        client.release();
        await pool.end();
    }
}

updateCoursesAndLeads();
