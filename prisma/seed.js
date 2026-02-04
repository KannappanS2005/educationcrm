const { PrismaClient } = require('@prisma/client')
const { Pool } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')
const bcrypt = require('bcryptjs')
require('dotenv').config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('Start seeding ...')

    // 1. Create Users
    const passwordHash = await bcrypt.hash('password123', 10)

    const users = [
        { username: 'admin', email: 'admin@eduflow.com', name: 'Bob Admin', role: 'ADMIN' },
        { username: 'counselor', email: 'counselor@eduflow.com', name: 'Charlie Counselor', role: 'COUNSELOR' },
        { username: 'faculty', email: 'faculty@eduflow.com', name: 'Dr. Dave Faculty', role: 'FACULTY' },
        { username: 'fees', email: 'fees@eduflow.com', name: 'Eve Finance', role: 'FEEMARKETING' },
    ]

    for (const u of users) {
        await prisma.user.upsert({
            where: {
                username_email_role: {
                    username: u.username,
                    email: u.email,
                    role: u.role
                }
            },
            update: {},
            create: {
                username: u.username,
                email: u.email,
                name: u.name,
                role: u.role,
                passwordHash,
            },
        })
    }

    const counselor = await prisma.user.findFirst({ where: { username: 'counselor', role: 'COUNSELOR' } })
    const faculty = await prisma.user.findFirst({ where: { username: 'faculty', role: 'FACULTY' } })
    const admin = await prisma.user.findFirst({ where: { username: 'admin', role: 'ADMIN' } })

    // 2. Create Courses (Matching User's Google Form Options EXACTLY)
    const coursesData = [
        { name: 'Full Stack', code: 'FS-101', fees: 50000 },
        { name: 'Data science', code: 'DS-202', fees: 60000 },
        { name: 'Java', code: 'JV-303', fees: 25000 },
        { name: 'Graphical Design', code: 'GD-404', fees: 30000 },
        { name: 'Digital Marketing', code: 'DM-505', fees: 35000 },
    ]

    const createdCourses = []
    for (const c of coursesData) {
        const course = await prisma.course.upsert({
            where: { code: c.code },
            update: {},
            create: {
                name: c.name,
                code: c.code,
                fees: c.fees,
                facultyId: faculty.id,
            },
        })
        createdCourses.push(course)
    }

    // 3. Generate Leads (25 per status)
    const statuses = ['NEW', 'CONTACTED', 'DEMO', 'STUDENT', 'LOST']
    let counter = 1

    for (const status of statuses) {
        console.log(`Seeding 25 leads for status: ${status}...`)

        for (let i = 0; i < 25; i++) {
            const isStudent = status === 'STUDENT'
            const randomCourse = createdCourses[Math.floor(Math.random() * createdCourses.length)]
            const phone = `+9190000${String(counter).padStart(5, '0')}` // Unique phone

            // Create Lead
            const lead = await prisma.lead.create({
                data: {
                    name: `Lead ${status} ${i + 1}`,
                    email: `lead${counter}@example.com`,
                    phone: phone,
                    status: status,
                    source: i % 2 === 0 ? 'Google Form' : 'Walk-in',
                    counselorId: counselor.id,
                    interestedCourseId: randomCourse.id,
                    joinedAt: new Date(Date.now() - Math.floor(Math.random() * 10000000000)), // Random past date
                }
            })

            // If Student, create Student record and Payments
            if (isStudent) {
                const student = await prisma.student.create({
                    data: {
                        leadId: lead.id,
                        courseId: randomCourse.id,
                        totalFee: randomCourse.fees,
                        enrollmentDate: new Date(),
                    }
                })

                // Add a payment (Paid, Half, or Pending logic simulation)
                const paymentType = i % 3

                if (paymentType === 0) {
                    // Paid Full
                    await prisma.payment.create({
                        data: {
                            studentId: student.id,
                            amount: randomCourse.fees,
                            receivedById: admin.id,
                            method: 'UPI'
                        }
                    })
                } else if (paymentType === 1) {
                    // Paid Half
                    await prisma.payment.create({
                        data: {
                            studentId: student.id,
                            amount: randomCourse.fees / 2,
                            receivedById: admin.id,
                            method: 'CASH'
                        }
                    })
                }
            }

            // Add dummy activity
            await prisma.leadActivity.create({
                data: {
                    leadId: lead.id,
                    type: 'COMMENT',
                    content: `Auto-generated comment for ${status} lead.`,
                    creatorId: counselor.id
                }
            })

            counter++
        }
    }

    console.log('Seeding finished.')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
