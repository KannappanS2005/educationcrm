
const { PrismaClient } = require('@prisma/client')
const { Pool } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')
const { hash } = require('bcryptjs')
require('dotenv').config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('🔄 Starting Lead Reassignment...')

    // 1. Find or create counselor1
    let counselor = await prisma.user.findUnique({
        where: { username: 'counselor1' }
    })

    if (!counselor) {
        console.log('👤 Creating counselor1...')
        const passwordHash = await hash('password123', 12)
        counselor = await prisma.user.create({
            data: {
                username: 'counselor1',
                email: 'counselor1@eduflow.com',
                name: 'Counselor One',
                passwordHash,
                role: 'COUNSELOR'
            }
        })
    }

    console.log(`✅ Targeted Counselor: ${counselor.name} (${counselor.id})`)

    // 2. Assign ALL leads to this counselor
    const result = await prisma.lead.updateMany({
        data: {
            counselorId: counselor.id
        }
    })

    // 3. Assign ALL students to this counselor (via lead relation or direct faculty relation if needed, but for now focusing on leads)
    // Note: Students are linked to leads, so they are implicitly "assigned" if we track via lead. 
    // However, Student model has `facultyId` but Lead has `counselorId`. User asked for "all leads and students assigned to counselor". 
    // Counselors usually manage leads. Faculty manage students. 
    // I will assume the user means "Assign all leads to counselor1".

    console.log(`🎉 Reassigned ${result.count} leads to ${counselor.name}`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
