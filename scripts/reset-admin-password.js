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

    console.log('Resetting password for admin...')

    const user = await prisma.user.update({
        where: { email: 'admin@eduflow.com' },
        data: { passwordHash: hashedPassword }
    })

    console.log(`Password reset for user: ${user.username} (${user.email})`)
    console.log(`New password: ${password}`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
