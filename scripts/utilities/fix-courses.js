// Replace all courses with the exact 4 courses user wants
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function fixCourses() {
    try {
        console.log('🔄 Fixing courses to match requirements...\n');

        // Get all current courses
        const currentCourses = await prisma.course.findMany();
        console.log('Current courses:');
        currentCourses.forEach(c => console.log(`  - ${c.name} (${c.code})`));
        console.log('');

        // Required courses (using correct schema fields: fees, description)
        const requiredCourses = [
            { name: 'Full Stack', code: 'FS', fees: 50000, description: 'Full Stack Development' },
            { name: 'Data Science', code: 'DS', fees: 60000, description: 'Data Science & Analytics' },
            { name: 'Java', code: 'JAVA', fees: 40000, description: 'Java Programming' },
            { name: 'Graphical Design', code: 'GD', fees: 35000, description: 'Graphical Design & UI/UX' }
        ];

        // Update or create each required course
        for (const course of requiredCourses) {
            const existing = currentCourses.find(c =>
                c.code === course.code ||
                c.name.toLowerCase().includes(course.name.toLowerCase())
            );

            if (existing) {
                // Update existing
                await prisma.course.update({
                    where: { id: existing.id },
                    data: {
                        name: course.name,
                        code: course.code,
                        fees: course.fees,
                        description: course.description
                    }
                });
                console.log(`✅ Updated: ${existing.name} → ${course.name}`);
            } else {
                // Create new
                await prisma.course.create({
                    data: course
                });
                console.log(`✅ Created: ${course.name}`);
            }
        }

        // Delete courses not in required list
        const requiredCodes = requiredCourses.map(c => c.code);
        const toDelete = currentCourses.filter(c => !requiredCodes.includes(c.code));

        for (const course of toDelete) {
            // Check if any leads are using this course
            const leadsCount = await prisma.lead.count({
                where: { interestedCourseId: course.id }
            });

            if (leadsCount > 0) {
                console.log(`⚠️  Skipping delete of "${course.name}" - ${leadsCount} leads using it`);
            } else {
                await prisma.course.delete({
                    where: { id: course.id }
                });
                console.log(`🗑️  Deleted: ${course.name}`);
            }
        }

        console.log('\n📋 Final courses:');
        const finalCourses = await prisma.course.findMany({
            orderBy: { name: 'asc' }
        });
        finalCourses.forEach(c => {
            console.log(`  ✓ ${c.name} (${c.code}) - ₹${c.fees}`);
        });

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

fixCourses();
