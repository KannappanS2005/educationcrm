import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { FollowupsClient } from "@/components/counselor/followups-client"
import { startOfDay, subDays } from "date-fns"
import { LeadStatus } from "@prisma/client"

export default async function FollowupsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'COUNSELOR') {
        redirect("/dashboard")
    }

    const todayStart = startOfDay(new Date())
    const allowedStatuses: LeadStatus[] = ['NEW', 'CONTACTED']
    const endOfToday = new Date()
    endOfToday.setHours(23, 59, 59, 999)

    // Common include for lead details
    // Common include for lead details
    const leadInclude = {
        interestedCourse: true,
        counselor: true,
        activities: {
            orderBy: { timestamp: 'desc' as const },
            take: 10
        }
    }

    // 1. Fetch Today's Tasks
    const todayLeads = await db.lead.findMany({
        where: {
            counselorId: session.user.id,
            status: { in: allowedStatuses },
            nextFollowUp: {
                gte: todayStart,
                lte: endOfToday
            }
        },
        include: leadInclude,
        orderBy: { createdAt: 'desc' },
        take: 15
    })

    // 2. Fetch Overdue Tasks
    const overdueLeads = await db.lead.findMany({
        where: {
            counselorId: session.user.id,
            status: { in: allowedStatuses },
            nextFollowUp: { lt: todayStart }
        },
        include: leadInclude,
        orderBy: { nextFollowUp: 'asc' },
        take: 15
    })

    // 3. Fetch Upcoming Tasks
    const upcomingLeads = await db.lead.findMany({
        where: {
            counselorId: session.user.id,
            status: { in: allowedStatuses },
            nextFollowUp: { gt: endOfToday }
        },
        include: leadInclude,
        orderBy: { nextFollowUp: 'asc' },
        take: 15
    })

    return (
        <FollowupsClient
            todayLeads={todayLeads as any}
            overdueLeads={overdueLeads as any}
            upcomingLeads={upcomingLeads as any}
        />
    )
}
