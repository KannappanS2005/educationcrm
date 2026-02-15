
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

    console.log('Restoring student records...')

    for (const leadId of brokenIds) {
        console.log(`Processing lead ${leadId}...`)

        const lead = await prisma.lead.findUnique({
            where: { id: leadId },
            include: { interestedCourse: true }
        })

        if (!lead) {
            console.error(`Lead ${leadId} not found!`)
            continue
        }

        if (!lead.interestedCourse) {
            console.error(`Lead ${leadId} (${lead.name}) has no interested course! Cannot create student record.`)
            continue
        }

        // Check if student record already exists (just in case)
        const existing = await prisma.student.findUnique({
            where: { leadId: lead.id }
        })

        if (existing) {
            console.log(`Student record already exists for lead ${lead.id}. Skipping.`)
            continue
        }

        try {
            const newStudent = await prisma.student.create({
                data: {
                    leadId: lead.id,
                    courseId: lead.interestedCourse.id,
                    totalFee: lead.interestedCourse.fees,
                    enrollmentDate: new Date(),
                }
            })
            console.log(`SUCCESS: Created student record: ${newStudent.id} for ${lead.name}`)
        } catch (error) {
            console.error(`FAILED to create student for ${lead.name}:`, error)
        }
    }
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
