import { Metadata } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { MyLeadsClient } from "@/components/counselor/my-leads-client"

export const metadata: Metadata = {
    title: "My Leads",
    description: "View and manage your assigned leads",
}

export default async function MyLeadsPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        redirect("/login")
    }

    const leads = await db.lead.findMany({
        where: {
            counselorId: session.user.id,
            status: { in: ['NEW', 'CONTACTED'] },
            nextFollowUp: null
        },
        include: {
            interestedCourse: {
                select: {
                    code: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    const courses = await db.course.findMany({
        select: { id: true, name: true, code: true }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <MyLeadsClient initialLeads={leads} courses={courses} />
        </div>
    )
}
