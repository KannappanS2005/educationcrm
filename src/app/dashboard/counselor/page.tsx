import { Metadata } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { CounselorStats } from "@/components/counselor/counselor-stats"
import { CounselorOverviewClient } from "@/components/counselor/counselor-overview-client"

export const metadata: Metadata = {
    title: "Counselor Dashboard",
    description: "Manage your assigned leads and follow-ups",
}

export default async function CounselorDashboardPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        redirect("/login")
    }

    // Fetch stats for the current counselor
    const totalLeads = await db.lead.count({
        where: { counselorId: session.user.id }
    })

    const contactedLeads = await db.lead.count({
        where: {
            counselorId: session.user.id,
            status: { in: ['CONTACTED', 'DEMO'] }
        }
    })

    const convertedLeads = await db.lead.count({
        where: {
            counselorId: session.user.id,
            status: 'STUDENT'
        }
    })

    const pendingLeads = await db.lead.count({
        where: {
            counselorId: session.user.id,
            status: 'NEW'
        }
    })

    const lostLeads = await db.lead.count({
        where: {
            counselorId: session.user.id,
            status: 'LOST'
        }
    })

    return (
        <div className="flex-1 space-y-12 p-8 pt-6">
            <CounselorOverviewClient userName={session.user.name ?? null} />

            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Performance Summary</h2>
                </div>
                <CounselorStats
                    totalLeads={totalLeads}
                    contactedLeads={contactedLeads}
                    convertedLeads={convertedLeads}
                    pendingLeads={pendingLeads}
                    lostLeads={lostLeads}
                />
            </div>
        </div>
    )
}
