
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
    console.log('--- Investigation Start ---')
    console.log('Searching for "lognathan" specifically...')

    // Case-insensitive search for 'lognathan'
    const targetLeads = await prisma.lead.findMany({
        where: {
            name: { contains: 'lognathan', mode: 'insensitive' }
        },
        include: {
            student: true
        }
    })

    console.log(`Found ${targetLeads.length} leads matching "lognathan":`)
    targetLeads.forEach(l => {
        console.log(`Lead: ${l.name} (ID: ${l.id}), Email: ${l.email}, Status: ${l.status}`)
        console.log(`   -> Has Student Record: ${l.student ? 'YES (ID: ' + l.student.id + ')' : 'NO'}`)
    })

    console.log('\n-----------------------------------')
    console.log('Searching for leads starting with "R" that have status "STUDENT" but NO student record...')

    const potentiallyBrokenLeads = await prisma.lead.findMany({
        where: {
            name: { startsWith: 'r', mode: 'insensitive' },
            status: 'STUDENT',
            student: {
                is: null
            }
        }
    })

    console.log(`Found ${potentiallyBrokenLeads.length} leads starting with "r" with status STUDENT but missing student record:`)
    potentiallyBrokenLeads.forEach(l => {
        console.log(`BROKEN LEAD: ${l.name} (ID: ${l.id}), Updated At: ${l.updatedAt}`)
    })

    console.log('\n-----------------------------------')
    console.log('Searching for ALL leads with status "STUDENT" but NO student record (limit 10)...')
    const allBrokenLeads = await prisma.lead.findMany({
        where: {
            status: 'STUDENT',
            student: {
                is: null
            }
        },
        take: 10
    })
    allBrokenLeads.forEach(l => {
        console.log(`BROKEN LEAD (Any): ${l.name} (ID: ${l.id})`)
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
