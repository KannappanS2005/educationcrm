"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function assignFacultyToStudent(studentId: string, facultyId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== Role.ADMIN) {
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
    if (!session?.user || session.user.role !== Role.ADMIN) {
        throw new Error("Unauthorized")
    }

    try {
        await db.student.updateMany({
            where: { id: { in: studentIds } },
            data: { facultyId }
        })

        revalidatePath("/dashboard/students")
        return { success: true, count: studentIds.length }
    } catch (error) {
        console.error("Bulk Assign Faculty Error", error)
        return { success: false, error: "Failed to bulk assign faculty" }
    }
}
