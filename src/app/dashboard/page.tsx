import { getDashboardMetrics, TimeRange } from "@/services/metrics-service"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Role, LeadStatus } from "@prisma/client"
import { StatCard } from "@/components/dashboard/stat-card"
import { db } from "@/lib/db"
import { Badge } from "@/components/ui/badge"
import { SimpleBarChart, SimplePieChart, SimpleLineChart } from "@/components/dashboard/simple-charts"
import { TimeFilterClient } from "@/components/dashboard/time-filter-client"

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ timeRange?: string }>
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    // Await searchParams in Next.js 15+
    const params = await searchParams
    const timeRange = (params.timeRange || 'month') as TimeRange

    console.log('Dashboard - Time Range:', timeRange) // Debug log

    const metrics = await getDashboardMetrics(session.user.id, session.user.role as Role, timeRange)
    const role = session.user.role
    const isAdmin = role === 'ADMIN'

    // Admin-specific data
    let recentLeads: any[] = []
    let topCounselors: any[] = []
    let courseStats: any[] = []

    if (isAdmin) {
        // Recent leads (last 5)
        recentLeads = await db.lead.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                interestedCourse: true,
            },
        })

        // Top counselors by conversion rate
        const counselors = await db.user.findMany({
            where: { role: Role.COUNSELOR },
            include: {
                leads: {
                    select: {
                        id: true,
                        status: true,
                    },
                },
                _count: {
                    select: {
                        leads: true,
                    },
                },
            },
        })

        topCounselors = counselors
            .map((c) => ({
                name: c.name,
                totalLeads: c._count.leads,
                conversions: c.leads.filter((l) => l.status === LeadStatus.STUDENT).length,
                rate: c._count.leads > 0 ? Math.round((c.leads.filter((l) => l.status === LeadStatus.STUDENT).length / c._count.leads) * 100) : 0,
            }))
            .sort((a, b) => b.rate - a.rate)
            .slice(0, 3)

        // Course performance - Exclude LOST leads from interest count
        const courses = await db.course.findMany({
            include: {
                _count: {
                    select: {
                        students: true,
                    },
                },
                leads: {
                    where: {
                        status: {
                            in: ['NEW', 'CONTACTED', 'DEMO'],
                        },
                    },
                    select: { id: true },
                },
                students: {
                    include: {
                        payments: {
                            select: {
                                amount: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        })

        courseStats = courses.map((c) => {
            const revenue = c.students.reduce((sum: number, s: any) => {
                const paid = s.payments.reduce((p: number, payment: any) => p + payment.amount, 0)
                return sum + paid
            }, 0)

            const totalLeads = c.leads.length + c._count.students
            const conversionRate = totalLeads > 0 ? Math.round((c._count.students / totalLeads) * 100) : 0

            return {
                name: c.name,
                code: c.code,
                activeInterest: c.leads.length,
                enrolled: c._count.students,
                conversionRate,
                revenue,
            }
        })
    }

    // Prepare chart data
    const leadStatusData = isAdmin ? [
        { label: 'New', value: metrics.leadsByStatus.NEW || 0, color: '#3b82f6' },
        { label: 'Contacted', value: metrics.leadsByStatus.CONTACTED || 0, color: '#8b5cf6' },
        { label: 'Demo', value: metrics.leadsByStatus.DEMO || 0, color: '#10b981' },
        { label: 'Student', value: metrics.leadsByStatus.STUDENT || 0, color: '#f59e0b' },
        { label: 'Lost', value: metrics.leadsByStatus.LOST || 0, color: '#ef4444' },
    ] : []

    return (
        <div className="space-y-8 p-8">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
                <h1 className="text-3xl font-bold mb-2">Welcome back, {session.user.name}!</h1>
                <p className="text-blue-100">Here's what's happening with your business today.</p>
            </div>

            {/* Admin Stats */}
            {isAdmin && (
                <>
                    {/* 7 Stat Cards */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Total Leads"
                            value={metrics.totalLeads}
                            iconName="Users"
                            gradientClass="stat-gradient-blue"
                            delay={0}
                        />
                        <StatCard
                            title="Total Lost"
                            value={metrics.totalLost}
                            iconName="UserX"
                            gradientClass="stat-gradient-red"
                            delay={0.1}
                        />
                        <StatCard
                            title="Total Students"
                            value={metrics.totalStudents}
                            iconName="GraduationCap"
                            gradientClass="stat-gradient-green"
                            delay={0.2}
                        />
                        <StatCard
                            title="Total Users"
                            value={metrics.totalUsers || 0}
                            iconName="UserCheck"
                            gradientClass="stat-gradient-purple"
                            delay={0.3}
                        />
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        <StatCard
                            title="Total Courses"
                            value={metrics.totalCourses || 0}
                            iconName="BookOpen"
                            gradientClass="stat-gradient-indigo"
                            delay={0.4}
                        />
                        <StatCard
                            title="Conversion Rate"
                            value={`${metrics.conversionRate}%`}
                            iconName="TrendingUp"
                            gradientClass="stat-gradient-cyan"
                            delay={0.5}
                        />
                        <StatCard
                            title="Total Revenue"
                            value={`₹${(metrics.revenue.total / 100000).toFixed(1)}L`}
                            iconName="DollarSign"
                            gradientClass="stat-gradient-orange"
                            delay={0.6}
                        />
                    </div>

                    {/* Time Filter */}
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold">Analytics</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Showing data for: <span className="font-semibold text-primary capitalize">{timeRange}</span>
                            </p>
                        </div>
                        <TimeFilterClient currentRange={timeRange} />
                    </div>

                    {/* Analytics Charts */}
                    <div className="grid gap-6 md:grid-cols-3">
                        <SimplePieChart
                            data={leadStatusData}
                            title="Lead Status Distribution"
                        />
                        {metrics.leadsBySource && (
                            <SimpleBarChart
                                data={metrics.leadsBySource.map((s) => ({
                                    label: s.source,
                                    value: s.count
                                }))}
                                title="Lead Source Performance"
                                valueLabel="leads"
                            />
                        )}
                        {metrics.monthlyTrends && metrics.monthlyTrends.length > 0 && (
                            <SimpleLineChart
                                data={metrics.monthlyTrends.map(t => ({
                                    label: t.month,
                                    value1: t.leads,
                                    value2: t.students
                                }))}
                                title="Monthly Trends"
                                label1="Leads"
                                label2="Students"
                            />
                        )}
                    </div>

                    {/* Course Performance */}
                    <Card className="shadow-xl">
                        <CardHeader className="border-b">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg">
                                    <span className="text-white text-xl">📚</span>
                                </div>
                                <CardTitle className="text-xl">Course Performance</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Course
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Code
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Active Interest
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Enrolled
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Conversion
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Revenue
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {courseStats.map((course, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {course.name}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge variant="outline">
                                                        {course.code}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {course.activeInterest}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-green-600">
                                                        {course.enrolled}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {course.conversionRate}%
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        ₹{(course.revenue / 1000).toFixed(1)}K
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Leads & Top Counselors */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Recent Leads */}
                        <Card className="shadow-xl">
                            <CardHeader className="border-b">
                                <CardTitle>Recent Leads</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <div className="space-y-4">
                                    {recentLeads.map((lead) => (
                                        <div key={lead.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                                            <div>
                                                <p className="font-medium">{lead.name}</p>
                                                <p className="text-sm text-gray-500">
                                                    {lead.interestedCourse?.name || 'No course'}
                                                </p>
                                            </div>
                                            <Badge>
                                                {lead.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Top Counselors */}
                        <Card className="shadow-xl">
                            <CardHeader className="border-b">
                                <CardTitle>Top Counselors</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <div className="space-y-4">
                                    {topCounselors.map((counselor, idx) => (
                                        <div key={idx} className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{counselor.name}</p>
                                                <p className="text-sm text-gray-500">
                                                    {counselor.conversions}/{counselor.totalLeads} converted
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-green-600">
                                                    {counselor.rate}%
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}

            {/* Non-Admin View */}
            {!isAdmin && (
                <div className="grid gap-6 md:grid-cols-3">
                    <StatCard
                        title="My Leads"
                        value={metrics.totalLeads}
                        iconName="Users"
                        gradientClass="stat-gradient-blue"
                    />
                    <StatCard
                        title="Converted"
                        value={metrics.totalStudents}
                        iconName="GraduationCap"
                        gradientClass="stat-gradient-green"
                    />
                    <StatCard
                        title="Conversion Rate"
                        value={`${metrics.conversionRate}%`}
                        iconName="TrendingUp"
                        gradientClass="stat-gradient-cyan"
                    />
                </div>
            )}
        </div>
    )
}
