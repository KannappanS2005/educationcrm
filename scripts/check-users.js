const { PrismaClient } = require('@prisma/client')
const { Pool } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')

// Explicitly using the connection string from .env
const connectionString = "postgresql://postgres:2005@localhost:5432/eduflowcrm?schema=public"

// Initialize pool and adapter similar to src/lib/db.ts
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('Connecting to database...')
    const users = await prisma.user.findMany()
    console.log('Users found:', users.length)
    users.forEach(u => {
        console.log(`- ID: ${u.id}, Name: ${u.name}, Username: ${u.username}, Email: ${u.email}, Role: ${u.role}, PasswordHashLength: ${u.passwordHash?.length}`)
    })
}

main()
    .catch((e) => {
        console.error('Error:', e)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
