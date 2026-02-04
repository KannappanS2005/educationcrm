import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getDashboardMetrics } from '@/services/metrics-service'
import { Role, LeadStatus } from '@prisma/client'
import { db } from '@/lib/db'
import { TimeRange } from '@/services/metrics-service'

export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const timeRange = (searchParams.get('timeRange') || 'month') as TimeRange

    try {
        // Fetch metrics with time range
        const metrics = await getDashboardMetrics(
            session.user.id,
            session.user.role as Role,
            timeRange
        )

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

        return NextResponse.json({
            metrics,
            recentLeads,
            topCounselors,
            courseStats,
        })
    } catch (error) {
        console.error('Dashboard API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
