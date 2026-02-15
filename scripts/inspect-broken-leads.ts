
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import * as dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    const brokenIds = [
        'cml905ail00040g77vivhybr1', // Roshini PM
        'cml90sadg002q0g7771l74ibb'  // Loganathan
    ]

    const leads = await prisma.lead.findMany({
        where: { id: { in: brokenIds } },
        include: {
            interestedCourse: true,
            counselor: true
        }
    })

    console.log('--- BROKEN LEADS DETAILS ---')
    leads.forEach(l => {
        console.log(JSON.stringify(l, null, 2))
    })
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
