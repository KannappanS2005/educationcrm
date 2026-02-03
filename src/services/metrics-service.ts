import { db } from "@/lib/db"
import { Role, LeadStatus } from "@prisma/client"

export type DashboardMetrics = {
    totalLeads: number
    leadsByStatus: Record<LeadStatus, number>
    totalStudents: number
    conversionRate: number
    revenue: {
        total: number
        collected: number
        pending: number
    }
}

/**
 * Single source of truth for dashboard numbers.
 * @param userId - Requesting user's ID
 * @param role - Requesting user's Role
 */
export async function getDashboardMetrics(userId: string, role: Role): Promise<DashboardMetrics> {

    // 1. Define Scope based on Role
    const leadWhere: any = {}
    const studentWhere: any = {}

    if (role === Role.COUNSELOR) {
        leadWhere.counselorId = userId
        // Students are linked to leads, so we filter students where lead.counselorId = userId
        studentWhere.lead = { counselorId: userId }
    } else if (role === Role.FACULTY) {
        // Faculty see students in THEIR courses
        studentWhere.course = { facultyId: userId }
        // Faculty usually don't track raw leads, but if they did, it would be by course interest
        leadWhere.interestedCourse = { facultyId: userId }
    }
    // Owner/Admin/Fee see ALL (empty where clause)

    // 2. Fetch Data (Parallel for speed)
    const [
        totalLeads,
        leadsGrouped,
        students,
        totalRevenue
    ] = await Promise.all([
        db.lead.count({ where: leadWhere }),
        db.lead.groupBy({
            by: ['status'],
            where: leadWhere,
            _count: { status: true }
        }),
        db.student.findMany({
            where: studentWhere,
            select: {
                totalFee: true,
                payments: { select: { amount: true } }
            }
        }),
        // For revenue, it's easier to sum from students fetched above to ensure consistency
        // rather than a separate aggregate that might miss the granular filtering logic
        Promise.resolve(0)
    ])

    // 3. Process Leads by Status
    const statusCounts = leadsGrouped.reduce((acc, curr) => {
        acc[curr.status] = curr._count.status
        return acc
    }, {} as Record<LeadStatus, number>)

    // Fill 0 for missing statuses
    Object.values(LeadStatus).forEach(s => {
        if (!statusCounts[s]) statusCounts[s] = 0
    })

    // 4. Calculate Revenue
    let revenueTotal = 0
    let revenueCollected = 0

    students.forEach(s => {
        revenueTotal += s.totalFee
        const paid = s.payments.reduce((sum, p) => sum + p.amount, 0)
        revenueCollected += paid
    })

    const totalStudentsCount = students.length

    // 5. Conversion Rate Rule: (Total Students / Total Leads) * 100
    // Note: Total Leads includes those who became students, as per user rule "leads are single source of truth"
    const conversionRate = totalLeads > 0
        ? ((statusCounts[LeadStatus.STUDENT] / totalLeads) * 100)
        : 0

    return {
        totalLeads,
        leadsByStatus: statusCounts,
        totalStudents: totalStudentsCount,
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        revenue: {
            total: revenueTotal,
            collected: revenueCollected,
            pending: revenueTotal - revenueCollected
        }
    }
}
