// Update course names to match user's requirements
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function updateCourses() {
    try {
        console.log('🔄 Updating course names...\n');

        // Get current courses
        const courses = await prisma.course.findMany();
        console.log('Current courses:');
        courses.forEach(c => console.log(`  - ${c.name} (${c.code})`));
        console.log('');

        // Update to exact names user wants
        const updates = [
            { oldName: 'Full Stack', newName: 'Full Stack', code: 'FS' },
            { oldName: 'Data Science', newName: 'Data Science', code: 'DS' },
            { oldName: 'Java', newName: 'Java', code: 'JAVA' },
            { oldName: 'Graphical Design', newName: 'Graphical Design', code: 'GD' }
        ];

        for (const update of updates) {
            const course = courses.find(c =>
                c.name.toLowerCase().includes(update.oldName.toLowerCase()) ||
                c.code === update.code
            );

            if (course) {
                if (course.name !== update.newName) {
                    await prisma.course.update({
                        where: { id: course.id },
                        data: { name: update.newName }
                    });
                    console.log(`✅ Updated: "${course.name}" → "${update.newName}"`);
                } else {
                    console.log(`✓ Already correct: "${course.name}"`);
                }
            } else {
                console.log(`⚠️  Not found: ${update.oldName}`);
            }
        }

        console.log('\n📋 Final courses:');
        const finalCourses = await prisma.course.findMany();
        finalCourses.forEach(c => console.log(`  - ${c.name} (${c.code})`));

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

updateCourses();
