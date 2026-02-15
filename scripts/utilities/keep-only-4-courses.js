// Delete old courses and keep only the 4 required ones
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function keepOnlyRequiredCourses() {
    try {
        console.log('🔄 Removing old courses and keeping only 4 required courses...\n');

        // Get all courses
        const allCourses = await prisma.course.findMany();
        console.log('Current courses:');
        allCourses.forEach(c => console.log(`  - ${c.name} (${c.code})`));
        console.log('');

        // Required course codes
        const requiredCodes = ['FS', 'DS', 'JAVA', 'GD'];

        // Find courses to keep and delete
        const toKeep = allCourses.filter(c => requiredCodes.includes(c.code));
        const toDelete = allCourses.filter(c => !requiredCodes.includes(c.code));

        console.log(`✅ Keeping ${toKeep.length} courses:`);
        toKeep.forEach(c => console.log(`  ✓ ${c.name} (${c.code})`));
        console.log('');

        console.log(`🗑️  Deleting ${toDelete.length} courses:`);
        toDelete.forEach(c => console.log(`  - ${c.name} (${c.code})`));
        console.log('');

        // For each course to delete, reassign its leads to a similar course
        for (const oldCourse of toDelete) {
            // Count leads using this course
            const leadsCount = await prisma.lead.count({
                where: { interestedCourseId: oldCourse.id }
            });

            if (leadsCount > 0) {
                console.log(`📝 Reassigning ${leadsCount} leads from "${oldCourse.name}"...`);

                // Map old courses to new ones
                let newCourseCode = 'FS'; // Default to Full Stack

                if (oldCourse.name.toLowerCase().includes('marketing')) {
                    newCourseCode = 'GD'; // Marketing → Graphical Design
                } else if (oldCourse.name.toLowerCase().includes('design') || oldCourse.name.toLowerCase().includes('ui')) {
                    newCourseCode = 'GD'; // Design → Graphical Design
                } else if (oldCourse.name.toLowerCase().includes('python') || oldCourse.name.toLowerCase().includes('programming')) {
                    newCourseCode = 'JAVA'; // Python → Java
                }

                const newCourse = toKeep.find(c => c.code === newCourseCode);

                if (newCourse) {
                    await prisma.lead.updateMany({
                        where: { interestedCourseId: oldCourse.id },
                        data: { interestedCourseId: newCourse.id }
                    });
                    console.log(`  ✅ Reassigned to "${newCourse.name}"`);
                } else {
                    // Set to null if no match
                    await prisma.lead.updateMany({
                        where: { interestedCourseId: oldCourse.id },
                        data: { interestedCourseId: null }
                    });
                    console.log(`  ⚠️  Set to null (no match)`);
                }
            }

            // Check students using this course
            const studentsCount = await prisma.student.count({
                where: { courseId: oldCourse.id }
            });

            if (studentsCount > 0) {
                console.log(`📝 Reassigning ${studentsCount} students from "${oldCourse.name}"...`);

                let newCourseCode = 'FS';
                if (oldCourse.name.toLowerCase().includes('marketing')) {
                    newCourseCode = 'GD';
                } else if (oldCourse.name.toLowerCase().includes('design') || oldCourse.name.toLowerCase().includes('ui')) {
                    newCourseCode = 'GD';
                } else if (oldCourse.name.toLowerCase().includes('python') || oldCourse.name.toLowerCase().includes('programming')) {
                    newCourseCode = 'JAVA';
                }

                const newCourse = toKeep.find(c => c.code === newCourseCode);

                if (newCourse) {
                    await prisma.student.updateMany({
                        where: { courseId: oldCourse.id },
                        data: { courseId: newCourse.id }
                    });
                    console.log(`  ✅ Reassigned to "${newCourse.name}"`);
                }
            }

            // Now delete the course
            await prisma.course.delete({
                where: { id: oldCourse.id }
            });
            console.log(`  🗑️  Deleted "${oldCourse.name}"\n`);
        }

        console.log('📋 Final courses:');
        const finalCourses = await prisma.course.findMany({
            orderBy: { name: 'asc' }
        });
        finalCourses.forEach(c => {
            console.log(`  ✓ ${c.name} (${c.code}) - ₹${c.fees}`);
        });

        console.log(`\n✅ Done! Now you have exactly ${finalCourses.length} courses.`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

keepOnlyRequiredCourses();
