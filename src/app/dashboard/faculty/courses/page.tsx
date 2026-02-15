import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { redirect } from "next/navigation"
import { FacultyCoursesClient } from "@/components/faculty/faculty-courses-client"

export const metadata: Metadata = {
    title: "My Courses",
    description: "Courses assigned to you",
}

export default async function FacultyCoursesPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'FACULTY') {
        redirect("/dashboard")
    }

    const courses = await db.course.findMany({
        where: {
            facultyId: session.user.id
        },
        select: {
            id: true,
            name: true,
            code: true,
            fees: true,
            duration: true,
            description: true,
            _count: {
                select: {
                    students: true
                }
            }
        },
        orderBy: {
            name: 'asc'
        }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <FacultyCoursesClient courses={courses} />
        </div>
    )
}
