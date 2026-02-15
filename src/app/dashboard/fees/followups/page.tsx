import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { Role } from "@prisma/client"
import { FeeFollowupsClient } from "@/components/fees/fee-followups-client"

export default async function FeeFollowupsPage() {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== Role.FEEMARKETING) {
        redirect("/dashboard")
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const sevenDaysLater = new Date(today)
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)

    const studentInclude = {
        lead: true,
        course: true,
        faculty: true,
        payments: true
    }

    const overdueStudentsData = await db.student.findMany({
        where: {
            nextPaymentDate: {
                lt: today
            }
        },
        include: studentInclude
    })

    const dueTodayStudentsData = await db.student.findMany({
        where: {
            nextPaymentDate: {
                gte: today,
                lt: tomorrow
            }
        },
        include: studentInclude
    })

    const upcomingStudentsData = await db.student.findMany({
        where: {
            nextPaymentDate: {
                gte: tomorrow,
                lte: sevenDaysLater
            }
        },
        include: studentInclude
    })

    // Map to FeeStudent interface
    const mapStudent = (s: any) => ({
        id: s.id,
        name: s.lead.name,
        phone: s.lead.phone,
        email: s.lead.email,
        courseName: s.course.name,
        totalFee: s.totalFee,
        payments: s.payments,
        nextPaymentDate: s.nextPaymentDate,
        enrollmentDate: s.enrollmentDate,
        lead: s.lead,
        course: s.course,
        faculty: s.faculty
    })

    return (
        <FeeFollowupsClient
            overdueStudents={overdueStudentsData.map(mapStudent)}
            todayStudents={dueTodayStudentsData.map(mapStudent)}
            upcomingStudents={upcomingStudentsData.map(mapStudent)}
        />
    )
}
