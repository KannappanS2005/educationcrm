const { PrismaClient } = require('@prisma/client')
const { Pool } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')
const bcrypt = require('bcryptjs')

const connectionString = "postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public"
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    const password = 'password123'
    const hashedPassword = await bcrypt.hash(password, 10)

    console.log('Resetting password for ALL users to "password123"...')

    const result = await prisma.user.updateMany({
        data: { passwordHash: hashedPassword }
    })

    console.log(`Updated passwords for ${result.count} users.`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
