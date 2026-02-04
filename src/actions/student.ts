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

            // 2. Update Lead Status
            await tx.lead.update({
                where: { id: leadId },
                data: { status: LeadStatus.STUDENT }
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
        return { success: true }
    } catch (error) {
        console.error("Conversion Error", error)
        return { success: false, error: "Failed to convert student" }
    }
}
