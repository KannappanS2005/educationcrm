"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function assignFacultyToStudent(studentId: string, facultyId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== Role.ADMIN && session.user.role !== Role.COUNSELOR)) {
        throw new Error("Unauthorized")
    }

    try {
        await db.student.update({
            where: { id: studentId },
            data: { facultyId }
        })

        revalidatePath("/dashboard/students")
        return { success: true }
    } catch (error) {
        console.error("Assign Faculty Error", error)
        return { success: false, error: "Failed to assign faculty" }
    }
}

export async function bulkAssignFaculty(studentIds: string[], facultyId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== Role.ADMIN && session.user.role !== Role.COUNSELOR)) {
        throw new Error("Unauthorized")
    }

    try {
        if (facultyId === "AUTO") {
            // Auto-assign based on course
            const students = await db.student.findMany({
                where: { id: { in: studentIds } },
                include: { course: true }
            })

            let count = 0

            // We need to fetch all faculties and their courses to match
            const faculties = await db.user.findMany({
                where: { role: Role.FACULTY },
                include: { courses: true }
            })

            for (const student of students) {
                // Find faculty for this course
                const matchedFaculty = faculties.find(f => f.courses.some(c => c.id === student.courseId))

                if (matchedFaculty) {
                    await db.student.update({
                        where: { id: student.id },
                        data: { facultyId: matchedFaculty.id }
                    })
                    count++
                }
            }

            revalidatePath("/dashboard/students")
            return { success: true, count }
        } else {
            // Standard bulk assign
            await db.student.updateMany({
                where: { id: { in: studentIds } },
                data: { facultyId }
            })

            revalidatePath("/dashboard/students")
            return { success: true, count: studentIds.length }
        }
    } catch (error) {
        console.error("Bulk Assign Faculty Error", error)
        return { success: false, error: "Failed to bulk assign faculty" }
    }
}
