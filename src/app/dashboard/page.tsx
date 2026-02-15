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
import { AdminDashboard } from "@/components/dashboard/admin-dashboard"
import { CounselorDashboard } from "@/components/dashboard/counselor-dashboard"
import { FacultyDashboard } from "@/components/dashboard/faculty-dashboard"
import { FeeMarketingDashboard } from "@/components/dashboard/feemarketing-dashboard"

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
    let recentStudents: any[] = [] // New for Faculty
    let topCounselors: any[] = []
    let courseStats: any[] = []

    if (role === Role.FACULTY) {
        recentStudents = await db.student.findMany({
            where: { facultyId: session.user.id },
            take: 5,
            orderBy: { enrollmentDate: 'desc' },
            include: {
                lead: { select: { name: true } },
                course: { select: { name: true, code: true } }
            }
        })
    }

    let recentPayments: any[] = []
    if (role === 'FEEMARKETING') {
        recentPayments = await db.payment.findMany({
            take: 5,
            orderBy: { date: 'desc' },
            include: {
                student: {
                    include: {
                        lead: { select: { name: true } },
                        course: { select: { code: true } }
                    }
                }
            }
        })
    }

    if (isAdmin || role === 'COUNSELOR') {
        // Recent leads (last 5)
        // For Counselor, filter by their ID
        const whereClause = role === 'COUNSELOR' ? { counselorId: session.user.id } : {}

        recentLeads = await db.lead.findMany({
            where: whereClause,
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
                lost: c.leads.filter((l) => l.status === LeadStatus.LOST).length,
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
                            in: [LeadStatus.NEW, LeadStatus.CONTACTED, LeadStatus.DEMO],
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
    const showCharts = isAdmin || role === 'FEEMARKETING' || role === 'COUNSELOR'
    const leadStatusData = showCharts ? [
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

            {/* Admin Dashboard */}
            {isAdmin && (
                <AdminDashboard
                    metrics={metrics}
                    recentLeads={recentLeads}
                    topCounselors={topCounselors}
                    courseStats={courseStats}
                />
            )}

            {/* Counselor Dashboard */}
            {role === 'COUNSELOR' && (
                <CounselorDashboard
                    metrics={metrics}
                    recentLeads={recentLeads}
                    courseStats={courseStats}
                />
            )}

            {/* Fee/Marketing Stats */}
            {role === 'FEEMARKETING' && (
                <FeeMarketingDashboard
                    metrics={metrics}
                    recentPayments={recentPayments}
                    timeRange={timeRange}
                />
            )}

            {/* Faculty Dashboard */}
            {role === 'FACULTY' && (
                <FacultyDashboard
                    metrics={metrics}
                    recentStudents={recentStudents}
                />
            )}
        </div>
    )
}
