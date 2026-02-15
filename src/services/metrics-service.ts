import { db } from "@/lib/db"
import { Role, LeadStatus } from "@prisma/client"

export type TimeRange = 'today' | 'week' | 'month' | 'year'

export type DashboardMetrics = {
    totalLeads: number
    totalLost: number
    totalStudents: number
    totalUsers?: number
    totalCourses?: number
    totalBatches?: number
    batchesTaken?: number
    leadsByStatus: Record<LeadStatus, number>
    conversionRate: number
    revenue: {
        total: number
        collected: number
        pending: number
    }
    leadsBySource?: Array<{ source: string; count: number; conversions: number }>
    monthlyTrends?: Array<{ month: string; leads: number; students: number; revenue: number }>
    courseNames?: string[]
    revenueBySource?: Array<{ source: string; amount: number }>
    revenueByCourse?: Array<{ course: string; amount: number }>
    revenueByMethod?: Array<{ method: string; amount: number }>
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
        // Faculty see students assigned to THEM or in THEIR courses
        studentWhere.OR = [
            { facultyId: userId },
            { course: { facultyId: userId } }
        ]
        // Lead scoping remains course-based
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
    let totalBatches: number | undefined
    let batchesTaken: number | undefined
    let courseNames: string[] | undefined
    let revenueBySource: Array<{ source: string; amount: number }> | undefined
    let revenueByCourse: Array<{ course: string; amount: number }> | undefined
    let revenueByMethod: Array<{ method: string; amount: number }> | undefined
    let leadsBySource: Array<{ source: string; count: number; conversions: number }> | undefined
    let monthlyTrends: Array<{ month: string; leads: number; students: number; revenue: number }> | undefined

    if (role === Role.ADMIN || role === Role.FEEMARKETING || role === Role.COUNSELOR) {
        // Total users (staff count) - Admin/Fee only
        if (role === Role.ADMIN || role === Role.FEEMARKETING) {
            totalUsers = await db.user.count()
            totalCourses = await db.course.count()
        }

        // Lead source performance with conversions
        const sourceData = await db.lead.groupBy({
            by: ['source'],
            _count: { id: true },
            where: leadWhere, // Use the scoped filter
        })

        const sourceConversions = await db.lead.groupBy({
            by: ['source'],
            where: { ...leadWhere, status: LeadStatus.STUDENT },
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
            where: leadWhere,
            _count: { id: true }
        })

        const studentsByMonth = await db.lead.groupBy({
            by: ['createdAt'],
            where: {
                ...leadWhere,
                status: LeadStatus.STUDENT,
            },
            _count: { id: true }
        })

        // Payment scope
        const paymentWhere: any = {}
        if (role === Role.COUNSELOR) {
            paymentWhere.student = { lead: { counselorId: userId } }
        }

        // Revenue by month
        const paymentsByMonth = await db.payment.groupBy({
            by: ['date'],
            where: paymentWhere,
            _sum: { amount: true }
        })

        // Group by month
        const monthMap = new Map<string, { leads: number; students: number; revenue: number }>()

        leadsByMonth.forEach(item => {
            const month = new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0, revenue: 0 }
            monthMap.set(month, { ...existing, leads: existing.leads + item._count.id })
        })

        studentsByMonth.forEach(item => {
            const month = new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0, revenue: 0 }
            monthMap.set(month, { ...existing, students: existing.students + item._count.id })
        })

        paymentsByMonth.forEach(item => {
            const month = new Date(item.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0, revenue: 0 }
            monthMap.set(month, { ...existing, revenue: existing.revenue + (item._sum.amount || 0) })
        })

        // Compute Revenue by Source for Fee/Marketing
        const paymentsWithSource = await db.payment.findMany({
            where: paymentWhere,
            include: {
                student: {
                    include: {
                        lead: {
                            select: { source: true }
                        }
                    }
                }
            }
        })

        const revenueSourceMap = new Map<string, number>()
        paymentsWithSource.forEach(p => {
            const source = p.student?.lead?.source || 'Unknown'
            revenueSourceMap.set(source, (revenueSourceMap.get(source) || 0) + p.amount)
        })

        revenueBySource = Array.from(revenueSourceMap.entries())
            .map(([source, amount]) => ({ source, amount }))
            .sort((a, b) => b.amount - a.amount)

        // Compute Revenue by Course and Method
        const paymentsDetailed = await db.payment.findMany({
            where: paymentWhere,
            include: {
                student: {
                    include: {
                        course: { select: { code: true } }
                    }
                }
            }
        })

        const courseMap = new Map<string, number>()
        const methodMap = new Map<string, number>()

        paymentsDetailed.forEach(p => {
            const courseCode = p.student?.course?.code || 'Unknown'
            const method = p.method || 'Unknown'

            courseMap.set(courseCode, (courseMap.get(courseCode) || 0) + p.amount)
            methodMap.set(method, (methodMap.get(method) || 0) + p.amount)
        })

        revenueByCourse = Array.from(courseMap.entries())
            .map(([course, amount]) => ({ course, amount }))
            .sort((a, b) => b.amount - a.amount)

        revenueByMethod = Array.from(methodMap.entries())
            .map(([method, amount]) => ({ method, amount }))
            .sort((a, b) => b.amount - a.amount)

        // Convert monthMap to monthlyTrends
        monthlyTrends = Array.from(monthMap.entries())
            .map(([month, data]) => ({ month, ...data }))
            // Filter future months
            .filter(item => {
                const itemDate = new Date(item.month)
                const now = new Date()
                return itemDate.getFullYear() < now.getFullYear() ||
                    (itemDate.getFullYear() === now.getFullYear() && itemDate.getMonth() <= now.getMonth())
            })
            // Sort by date
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())

    } else if (role === Role.FACULTY) {
        // Faculty: Count active batches vs total batches taken
        const [activeBatches, totalCount] = await Promise.all([
            db.batch.findMany({
                where: {
                    OR: [
                        { facultyId: userId },
                        { course: { facultyId: userId } }
                    ],
                    status: 'ACTIVE'
                },
                select: {
                    courseId: true,
                    course: { select: { name: true } }
                }
            }),
            db.batch.count({
                where: {
                    OR: [
                        { facultyId: userId },
                        { course: { facultyId: userId } }
                    ]
                }
            })
        ])

        totalBatches = activeBatches.length
        batchesTaken = totalCount

        // Count unique courses these batches belong to
        const uniqueCourseIds = new Set(activeBatches.map(b => b.courseId))
        totalCourses = uniqueCourseIds.size
        courseNames = Array.from(new Set(activeBatches.map(b => b.course.name)))

        // Faculty: Monthly Trends (Student Enrollments - direct or via course)
        const studentsByMonth = await db.student.groupBy({
            by: ['enrollmentDate'],
            where: {
                OR: [
                    { facultyId: userId },
                    { course: { facultyId: userId } }
                ]
            },
            _count: { id: true }
        })

        const monthMap = new Map<string, { leads: number; students: number }>()

        studentsByMonth.forEach(item => {
            const month = new Date(item.enrollmentDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            const existing = monthMap.get(month) || { leads: 0, students: 0 }
            monthMap.set(month, { ...existing, students: existing.students + item._count.id })
        })

        // Sort by date (simple approach: convert to date object)
        monthlyTrends = Array.from(monthMap.entries())
            .map(([month, data]) => ({ month, ...data, revenue: 0 })) // Revenue data not granularly tracked for faculty trends yet
            .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())

        // Faculty: Course Distribution (using leadsBySource field for now to avoid breaking type)
        // ideally we should add a new field 'studentDistribution' to DashboardMetrics type, but to minimize changes:
        const courses = await db.course.findMany({
            where: { facultyId: userId },
            include: {
                _count: {
                    select: { students: true }
                }
            }
        })

        leadsBySource = courses.map(c => ({
            source: c.code, // reusing 'source' as 'course code'
            count: c._count.students,
            conversions: 0 // not applicable
        }))
    }

    return {
        totalLeads,
        totalLost: statusCounts[LeadStatus.LOST] || 0,
        leadsByStatus: statusCounts,
        totalStudents: totalStudentsCount,
        totalUsers,
        totalCourses,
        totalBatches: role === Role.FACULTY ? totalBatches : undefined,
        batchesTaken: role === Role.FACULTY ? batchesTaken : undefined,
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        revenue: {
            total: revenueTotal,
            collected: revenueCollected,
            pending: revenueTotal - revenueCollected
        },
        leadsBySource,
        monthlyTrends,
        courseNames,
        revenueBySource,
        revenueByCourse,
        revenueByMethod
    }
}
