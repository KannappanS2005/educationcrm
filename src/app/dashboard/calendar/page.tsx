import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { CalendarClient } from "@/components/calendar/calendar-client"

export const dynamic = 'force-dynamic'

export default async function CalendarPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const role = session.user.role

    const [students, newLeads, demoLeads, lostLeads, leadFollowUps, feeFollowUps, payments, tests, batches, batchSessions] = await Promise.all([
        // 1. Enrollments (Converted)
        db.student.findMany({
            take: 100,
            where: role === 'FACULTY' ? { course: { facultyId: session.user.id } } : {},
            orderBy: { enrollmentDate: 'desc' },
            include: {
                lead: { select: { name: true } },
                course: { select: { name: true, code: true } }
            }
        }),
        // 2. New Leads
        (role === 'COUNSELOR' || role === 'ADMIN') ? db.lead.findMany({
            take: 100,
            where: { status: 'NEW' },
            orderBy: { createdAt: 'desc' },
            select: { id: true, name: true, createdAt: true, source: true, phone: true }
        }) : Promise.resolve([]),
        // 3. Demo Scheduled
        (role === 'COUNSELOR' || role === 'ADMIN' || role === 'FACULTY') ? db.lead.findMany({
            take: 100,
            where: role === 'FACULTY'
                ? { status: 'DEMO', interestedCourse: { facultyId: session.user.id } }
                : { status: 'DEMO' },
            orderBy: { updatedAt: 'desc' },
            include: { interestedCourse: { include: { faculty: { select: { name: true } } } } }
        }) : Promise.resolve([]),
        // 4. Lost Leads
        (role === 'COUNSELOR' || role === 'ADMIN') ? db.lead.findMany({
            take: 100,
            where: { status: 'LOST' },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, name: true, updatedAt: true, phone: true }
        }) : Promise.resolve([]),
        // 5. Lead Follow-ups (Counselor + Admin)
        (role === 'COUNSELOR' || role === 'ADMIN') ? db.lead.findMany({
            take: 100,
            where: {
                nextFollowUp: { not: null },
                status: { notIn: ['DEMO', 'STUDENT', 'LOST'] }
            },
            orderBy: { nextFollowUp: 'asc' },
            select: { id: true, name: true, nextFollowUp: true, status: true, phone: true }
        }) : Promise.resolve([]),
        // 6. Fee Follow-ups (Fee Marketer + Admin)
        (role === 'FEEMARKETING' || role === 'ADMIN') ? db.student.findMany({
            where: {
                ...(role === 'FEEMARKETING' ? { feeMarketerId: session.user.id } : {}), // Admin sees all
                nextPaymentDate: { not: null }
            },
            select: {
                id: true,
                nextPaymentDate: true,
                lead: { select: { name: true, phone: true } },
                course: { select: { name: true } },
                totalFee: true,
                payments: { select: { amount: true } }
            }
        }).then(students => students.map(s => ({
            id: s.id,
            name: s.lead.name,
            nextFollowUp: s.nextPaymentDate,
            status: 'FEE_FOLLOWUP',
            phone: s.lead.phone,
            balance: s.totalFee - s.payments.reduce((acc, p) => acc + p.amount, 0),
            courseName: s.course.name
        }))) : Promise.resolve([]),
        // 7. Payments
        (role === 'FEEMARKETING' || role === 'ADMIN') ? db.payment.findMany({
            take: 100,
            orderBy: { date: 'desc' },
            include: {
                student: {
                    include: {
                        lead: { select: { name: true } },
                        course: { select: { code: true } },
                        payments: true
                    }
                }
            }
        }) : Promise.resolve([]),
        // 8. Tests
        (role === 'FACULTY' || role === 'ADMIN') ? db.test.findMany({
            where: role === 'FACULTY' ? {
                batch: { course: { facultyId: session.user.id } }
            } : {},
            include: {
                batch: {
                    include: { course: true }
                }
            },
            orderBy: { date: 'asc' }
        }) : Promise.resolve([]),
        // 9. Batches
        (role === 'FACULTY' || role === 'ADMIN') ? db.batch.findMany({
            where: role === 'FACULTY' ? {
                OR: [
                    { facultyId: session.user.id },
                    { course: { facultyId: session.user.id } }
                ]
            } : {},
            include: { course: true },
            orderBy: { startDate: 'asc' }
        }) : Promise.resolve([]),
        // 10. Batch Sessions
        (role === 'FACULTY' || role === 'ADMIN') ? db.batchSession.findMany({
            where: role === 'FACULTY' ? {
                batch: {
                    OR: [
                        { facultyId: session.user.id },
                        { course: { facultyId: session.user.id } }
                    ]
                }
            } : {},
            include: { batch: true },
            orderBy: { date: 'desc' },
            take: 100
        }) : Promise.resolve([])
    ])

    const calendarData = [
        ...students.map(s => ({
            id: s.id,
            date: s.enrollmentDate,
            type: 'enrollment' as const,
            title: s.lead?.name || 'Unknown Student',
            subtitle: s.course.code,
            details: 'Student Joined'
        })),
        ...newLeads.map(l => ({
            id: l.id,
            date: l.createdAt,
            type: 'new-lead' as const,
            title: l.name,
            subtitle: l.source,
            details: 'New Lead'
        })),
        ...(demoLeads as any[]).map(l => ({
            id: l.id,
            date: l.updatedAt,
            type: 'demo' as const,
            title: `Demo Scheduled`,
            subtitle: l.interestedCourse?.faculty?.name ? `with ${l.interestedCourse.faculty.name}` : 'Unassigned Faculty',
            details: l.interestedCourse?.name || 'Unspecified Course'
        })),
        ...lostLeads.map(l => ({
            id: l.id,
            date: l.updatedAt,
            type: 'lost' as const,
            title: l.name,
            subtitle: 'Lost Lead',
            details: 'Marked as Lost'
        })),
        ...leadFollowUps.map(l => ({
            id: l.id + '-followup-unique',
            date: l.nextFollowUp!,
            type: 'follow-up' as const,
            title: l.name,
            subtitle: l.status,
            details: 'Follow-up Scheduled',
            meta: {
                phone: l.phone
            }
        })),
        ...(feeFollowUps as any[])
            .filter(l => (l.balance || 0) > 0)
            .map(l => ({
                id: l.id + '-feefollowup-unique',
                date: l.nextFollowUp!,
                type: 'follow-up' as const,
                title: l.name,
                subtitle: 'Fee Follow-up',
                details: l.balance !== undefined
                    ? `Due: ₹${l.balance}`
                    : 'Follow-up Scheduled',
                meta: {
                    phone: l.phone,
                    balance: l.balance,
                    course: l.courseName
                }
            })),
        ...(payments as any[])
            .filter(p => new Date(p.date) <= new Date()) // Hide future-dated payments
            .map(p => {
                const totalPaid = p.student.payments.reduce((acc: number, curr: any) => acc + curr.amount, 0)
                const fullyPaid = totalPaid >= p.student.totalFee
                return {
                    id: p.id,
                    date: p.date,
                    type: 'payment' as const,
                    title: `₹${p.amount} Received`,
                    subtitle: p.student.lead.name,
                    details: `Payment (${p.method})`,
                    meta: {
                        isFullyPaid: fullyPaid
                    }
                }
            }),
        ...(tests as any[]).map(t => ({
            id: t.id,
            date: t.date,
            type: 'test' as const,
            title: `Test: ${t.title}`,
            subtitle: t.batch.name,
            details: `${t.totalMarks} Marks • ${t.duration || 'No duration'}`
        })),
        ...(batches as any[]).map(b => ({
            id: b.id,
            date: b.startDate || b.createdAt, // Fallback to createdAt if startDate missing
            type: 'batch' as const,
            title: `Batch: ${b.name}`,
            subtitle: b.course.code,
            details: 'Batch Start Date'
        })),
        ...(batchSessions as any[]).map(bs => ({
            id: bs.id,
            date: bs.date,
            type: 'batch-session' as const, // New type for completed sessions
            title: `Class Completed`,
            subtitle: bs.batch.name,
            details: 'Meeting Recorded'
        }))
    ]

    return <CalendarClient data={calendarData} />
}

