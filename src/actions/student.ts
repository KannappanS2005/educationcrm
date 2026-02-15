"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { LeadStatus, Role } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function convertLeadToStudent(leadId: string, totalFee: number, courseId: string) {
    const session = await getServerSession(authOptions)
    const userRole = session?.user?.role as Role
    if (!session?.user || (userRole !== Role.ADMIN && userRole !== Role.COUNSELOR)) {
        throw new Error("Unauthorized")
    }

    try {
        await db.$transaction(async (tx) => {
            // 1. Verify Lead
            const lead = await tx.lead.findUnique({ where: { id: leadId } })
            if (!lead) throw new Error("Lead not found")
            if (lead.status === LeadStatus.STUDENT) throw new Error("Already a student")

            // 2. Update Lead Status and Assign Counselor if needed
            const updateData: any = { status: LeadStatus.STUDENT }

            // If the user converting is a counselor, assign the lead to them if not already assigned (or reassign?)
            // Usually, if a counselor converts, they own the student.
            if (userRole === Role.COUNSELOR) {
                updateData.counselorId = session.user.id
            }

            await tx.lead.update({
                where: { id: leadId },
                data: updateData
            })

            // 3. Create Student Record
            await tx.student.create({
                data: {
                    leadId: leadId,
                    courseId: courseId,
                    totalFee: totalFee,
                    enrollmentDate: new Date()
                }
            })

            // 4. Log Activity
            await tx.leadActivity.create({
                data: {
                    leadId,
                    type: "STATUS_CHANGE",
                    content: `Converted to Student. Fee set to ${totalFee}.`,
                    creatorId: session.user.id
                }
            })
        })

        revalidatePath("/dashboard")
        revalidatePath("/dashboard/students")
        revalidatePath("/dashboard/counselor")
        return { success: true }
    } catch (error) {
        console.error("Conversion Error", error)
        return { success: false, error: "Failed to convert student" }
    }
}
// ... existing code ...

export async function handoverStudents(studentIds: string[]) {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== Role.COUNSELOR && session.user.role !== Role.ADMIN)) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        await db.student.updateMany({
            where: {
                id: { in: studentIds }
            },
            data: {
                handedOver: true
            }
        })

        // Log activity for each student's lead? 
        // We'd need to fetch them to get leadIds, or just do it in one go if possible.
        // For now, just updating the flag is sufficient as per request "i dont want to see in student list".

        revalidatePath("/dashboard/students")
        revalidatePath("/dashboard/counselor")
        return { success: true }
    } catch (error) {
        console.error("Handover error:", error)
        return { success: false, error: "Failed to handover students" }
    }
}

export async function assignFeeMarketer(studentId: string, feeMarketerId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== Role.ADMIN && session.user.role !== Role.COUNSELOR)) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        await db.student.update({
            where: { id: studentId },
            data: { feeMarketerId: feeMarketerId || null } // Allow unassigning if empty string
        })

        revalidatePath("/dashboard/students")
        return { success: true }
    } catch (error) {
        console.error("Assign Fee Marketer Error", error)
        return { success: false, error: "Failed to assign fee marketer" }
    }
}

export async function bulkAssignFeeMarketer(studentIds: string[], feeMarketerId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || (session.user.role !== Role.ADMIN && session.user.role !== Role.COUNSELOR)) {
        return { success: false, error: "Unauthorized" }
    }

    try {
        await db.student.updateMany({
            where: { id: { in: studentIds } },
            data: { feeMarketerId: feeMarketerId || null }
        })

        revalidatePath("/dashboard/students")
        return { success: true }
    } catch (error) {
        console.error("Bulk Assign Fee Marketer Error", error)
        return { success: false, error: "Failed to bulk assign fee marketer" }
    }
}
