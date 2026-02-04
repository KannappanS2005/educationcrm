import { db } from "@/lib/db"
import { Role, LeadStatus } from "@prisma/client"

export type TimeRange = 'today' | 'week' | 'month' | 'year'

export type DashboardMetrics = {
    totalLeads: number
    totalLost: number
    totalStudents: number
    totalUsers?: number
    totalCourses?: number
    leadsByStatus: Record<LeadStatus, number>
    conversionRate: number
    revenue: {
        total: number
        collected: number
        pending: number
    }
    leadsBySource?: Array<{ source: string; count: number; conversions: number }>
    monthlyTrends?: Array<{ month: string; leads: number; students: number }>
}

function getDateRange(timeRange: TimeRange): Date {
    const now = new Date()
    const startDate = new Date()

    switch (timeRange) {
        case 'today':
            startDate.setHours(0, 0, 0, 0)
            break
        case 'week':
            startDate.setDate(now.getDate() - 7)
            break
        case 'month':
            startDate.setMonth(now.getMonth() - 1)
            break
        case 'year':
            startDate.setFullYear(now.getFullYear() - 1)
            break
    }

    return startDate
}

/**
 * Single source of truth for dashboard numbers.
 * @param userId - Requesting user's ID
 * @param role - Requesting user's Role
 */
export async function getDashboardMetrics(userId: string, role: Role, timeRange: TimeRange = 'month'): Promise<DashboardMetrics> {

    const startDate = getDateRange(timeRange)

    // Base filter for date range
    const dateFilter = {
        createdAt: {
            gte: startDate
        }
    }

    // 1. Define Scope based on Role
    const leadWhere: any = { ...dateFilter }
    const studentWhere: any = {} // Student model doesn't have createdAt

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

    // 6. Admin-specific metrics
    let totalUsers: number | undefined
    let totalCourses: number | undefined
    let leadsBySource: Array<{ source: string; count: number; conversions: number }> | undefined
    let monthlyTrends: Array<{ month: string; leads: number; students: number }> | undefined

    if (role === Role.ADMIN) {
        // Total users (staff count)
        totalUsers = await db.user.count()

        // Total courses
        totalCourses = await db.course.count()

        // Lead source performance with conversions
        const sourceData = await db.lead.groupBy({
            by: ['source'],
            _count: { id: true },
            where: dateFilter,
        })

        const sourceConversions = await db.lead.groupBy({
            by: ['source'],
            where: { status: LeadStatus.STUDENT, ...dateFilter },
            _count: { id: true },
        })

        leadsBySource = sourceData.map(s => ({
            source: s.source,
            count: s._count.id,
            conversions: sourceConversions.find(sc => sc.source === s.source)?._count.id || 0
        })).sort((a, b) => b.count - a.count)

        // Monthly trends
        const leadsByMonth = await db.lead.groupBy({
            by: ['createdAt'],
            where: dateFilter,
            _count: { id: true }
        })

        const studentsByMonth = await db.lead.groupBy({
            by: ['createdAt'],
            where: {
                status: LeadStatus.STUDENT,
                ...dateFilter
            },
            _count: { id: true }
        })

        // Group by month
        const monthMap = new Map<string, { leads: number; students: number }>()

        leadsByMonth.forEach(item => {
            const month = new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0 }
            monthMap.set(month, { ...existing, leads: existing.leads + item._count.id })
        })

        studentsByMonth.forEach(item => {
            const month = new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0 }
            monthMap.set(month, { ...existing, students: existing.students + item._count.id })
        })

        monthlyTrends = Array.from(monthMap.entries())
            .map(([month, data]) => ({ month, ...data }))
    }

    return {
        totalLeads,
        totalLost: statusCounts[LeadStatus.LOST] || 0,
        leadsByStatus: statusCounts,
        totalStudents: totalStudentsCount,
        totalUsers,
        totalCourses,
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        revenue: {
            total: revenueTotal,
            collected: revenueCollected,
            pending: revenueTotal - revenueCollected
        },
        leadsBySource,
        monthlyTrends
    }
}
