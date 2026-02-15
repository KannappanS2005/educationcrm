import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { AttendanceClient } from "@/components/faculty/attendance-client"

export const metadata: Metadata = {
    title: "Attendance",
    description: "Manage student attendance",
}

export default async function AttendancePage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'FACULTY') {
        redirect("/dashboard")
    }

    const batches = await db.batch.findMany({
        where: {
            OR: [
                { course: { facultyId: session.user.id } },
                { facultyId: session.user.id }
            ],
            NOT: {
                status: 'ARCHIVED'
            }
        },
        select: {
            id: true,
            name: true,
            courseId: true,
            course: {
                select: {
                    name: true,
                    code: true
                }
            },
            type: true,
            students: {
                select: {
                    id: true,
                    lead: {
                        select: {
                            name: true
                        }
                    }
                },
                orderBy: {
                    lead: {
                        name: 'asc'
                    }
                }
            },
            leads: {
                select: {
                    id: true,
                    name: true,
                    status: true
                },
                orderBy: {
                    name: 'asc'
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <AttendanceClient batches={batches} />
        </div>
    )
}
