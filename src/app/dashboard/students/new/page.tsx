import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { StudentEnrollmentForm } from "@/components/students/student-enrollment-form"
import { Role } from "@prisma/client"

export default async function NewStudentPage({
    searchParams,
}: {
    searchParams: Promise<{ leadId?: string }>
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user) redirect("/login")

    // Only Admin and Counselor can enroll students
    const userRole = session.user.role as Role
    if (userRole !== Role.ADMIN && userRole !== Role.COUNSELOR) {
        redirect("/dashboard")
    }

    const { leadId } = await searchParams

    if (!leadId) {
        // If no lead ID provided, maybe redirect to leads list to pick one?
        redirect("/dashboard/leads")
    }

    // Fetch Lead
    const lead = await db.lead.findUnique({
        where: { id: leadId }
    })

    if (!lead) notFound()

    // If already a student, redirect to student details
    if (lead.status === "STUDENT") {
        // Find the student record associated with this lead to redirect to
        const student = await db.student.findFirst({
            where: { leadId }
        })
        if (student) {
            redirect(`/dashboard/students/${student.id}`)
        } else {
            // Weird state, lead says student but no student record. Allow re-enrollment?
            // Or just reset status? Let's assume we can proceed or just show error.
            // For now, let's proceed but maybe warn? No, let's redirect to students list.
            redirect("/dashboard/students")
        }
    }

    // Fetch Courses for dropdown
    const courses = await db.course.findMany({
        select: {
            id: true,
            name: true,
            fees: true
        }
    })

    return (
        <div className="container py-10 fade-in">
            <StudentEnrollmentForm lead={lead} courses={courses} />
        </div>
    )
}
