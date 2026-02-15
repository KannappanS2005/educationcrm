import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { Role } from "@prisma/client"
import { LeadsClient } from "@/components/leads/leads-client"

export default async function LeadsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const userRole = session.user.role as Role

    // Fetch leads based on role
    const whereClause: any = {}

    if (userRole === Role.ADMIN) {
        // Admin sees ONLY NEW leads (for manual counselor assignment)
        whereClause.status = 'NEW'
    } else if (userRole === Role.COUNSELOR) {
        // Counselor sees their assigned leads OR unassigned NEW leads
        whereClause.OR = [
            { counselorId: session.user.id },
            { counselorId: null, status: 'NEW' }
        ]
        whereClause.status = {
            not: 'STUDENT'
        }
    } else {
        // Other roles see all non-STUDENT leads
        whereClause.status = {
            not: 'STUDENT'
        }
    }

    const leads = await db.lead.findMany({
        where: whereClause,
        orderBy: [
            { counselorId: { sort: 'asc', nulls: 'first' } },
            { createdAt: 'desc' }
        ],
        include: {
            interestedCourse: {
                select: {
                    id: true,
                    name: true
                }
            },
            counselor: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    })

    // Fetch courses for filter
    const courses = await db.course.findMany({
        select: {
            id: true,
            name: true
        },
        orderBy: { name: 'asc' }
    })

    // Fetch counselors for assignment (admin only)
    const counselors = userRole === Role.ADMIN ? await db.user.findMany({
        where: {
            role: Role.COUNSELOR
        },
        select: {
            id: true,
            name: true
        }
    }) : []

    // Fetch faculties for demo assignment
    const faculties = await db.user.findMany({
        where: {
            role: Role.FACULTY
        },
        select: {
            id: true,
            name: true
        }
    })

    return (
        <LeadsClient
            initialLeads={leads as any}
            courses={courses}
            counselors={counselors as any}
            faculties={faculties as any}
        />
    )
}
