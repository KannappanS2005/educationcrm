import { Metadata } from "next"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { DemosClient } from "@/components/counselor/demos-client"

export const metadata: Metadata = {
    title: "Demo Sessions",
    description: "Manage scheduled demos",
}

export default async function DemosPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        redirect("/login")
    }

    // Fetch ONLY demo leads
    const leads = await db.lead.findMany({
        where: {
            counselorId: session.user.id,
            status: 'DEMO'
        },
        include: {
            interestedCourse: {
                select: {
                    code: true,
                    id: true
                }
            },
            demoBatch: {
                select: {
                    id: true,
                    name: true,
                    startDate: true,
                    status: true,
                    faculty: { // Fetch the explicitly assigned faculty
                        select: { name: true }
                    }
                }
            }
        },
        orderBy: {
            updatedAt: 'desc' // Most recently updated/scheduled demos first
        }
    })

    const courses = await db.course.findMany({
        select: { id: true, name: true, code: true, facultyId: true }
    })

    const faculties = await db.user.findMany({
        where: { role: 'FACULTY' },
        select: { id: true, name: true }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <DemosClient initialLeads={leads} courses={courses} faculties={faculties} />
        </div>
    )
}
