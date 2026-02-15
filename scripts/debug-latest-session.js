const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

async function main() {
    console.log("Checking Batch Sessions...")
    const sessions = await db.batchSession.findMany({
        include: {
            batch: {
                include: {
                    course: true
                }
            }
        },
        orderBy: {
            date: 'desc'
        },
        take: 5
    })

    console.log(`Found ${sessions.length} sessions.`)
    sessions.forEach(s => {
        console.log(`Session ID: ${s.id}`)
        console.log(`Date: ${s.date}`)
        console.log(`Batch: ${s.batch.name}`)
        console.log(`Batch FacultyId: ${s.batch.facultyId}`)
        console.log(`Course FacultyId: ${s.batch.course.facultyId}`)
        console.log('---')
    })
}

main()
    .catch(e => console.error(e))
    .finally(async () => await db.$disconnect())
