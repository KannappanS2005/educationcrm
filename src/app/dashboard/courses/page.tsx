import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { CoursesClient } from "@/components/courses/courses-client"

export default async function CoursesPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    // Fetch all courses with student counts
    const courses = await db.course.findMany({
        include: {
            _count: {
                select: {
                    students: true,
                },
            },
        },
        orderBy: {
            name: 'asc',
        },
    })

    const courseData = courses.map((course) => ({
        id: course.id,
        name: course.name,
        code: course.code,
        description: course.description,
        fees: course.fees,
        duration: course.duration,
        studentsEnrolled: course._count.students
    }))

    return <CoursesClient initialCourses={courseData} />
}
