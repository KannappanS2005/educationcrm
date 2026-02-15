import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { FacultyStudentsClient } from "@/components/faculty/faculty-students-client"

export const metadata: Metadata = {
    title: "My Students",
    description: "Students enrolled in your courses",
}

export default async function FacultyStudentsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'FACULTY') {
        redirect("/dashboard")
    }

    const students = await db.student.findMany({
        where: {
            course: {
                facultyId: session.user.id
            }
        },
        include: {
            lead: {
                select: {
                    name: true,
                    phone: true,
                    email: true
                }
            },
            course: {
                select: {
                    name: true,
                    code: true
                }
            }
        },
        orderBy: {
            enrollmentDate: 'desc'
        }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <FacultyStudentsClient students={students} />
        </div>
    )
}
