"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function assignCounselorToLead(leadId: string, counselorId: string) {
    const session = await getServerSession(authOptions)
    // If not admin, check if it's a counselor assigning to themselves
    const isCounselorSelfAssign =
        session?.user?.role === Role.COUNSELOR &&
        session?.user?.id === counselorId;

    if (!session?.user || (session.user.role !== Role.ADMIN && !isCounselorSelfAssign)) {
        throw new Error("Unauthorized")
    }

    try {
        await db.lead.update({
            where: { id: leadId },
            data: {
                counselorId,
            }
        })

        await db.leadActivity.create({
            data: {
                leadId,
                type: "ASSIGNMENT",
                content: `Counselor assigned`,
                creatorId: session.user.id
            }
        })

        revalidatePath("/dashboard/leads")
        return { success: true }
    } catch (error) {
        console.error("Assign Counselor Error", error)
        return { success: false, error: "Failed to assign counselor" }
    }
}

export async function bulkAssignCounselor(leadIds: string[], counselorId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== Role.ADMIN) {
        throw new Error("Unauthorized")
    }

    try {
        // Update all leads
        await db.lead.updateMany({
            where: { id: { in: leadIds } },
            data: { counselorId }
        })

        // Create activity logs for each lead
        for (const leadId of leadIds) {
            await db.leadActivity.create({
                data: {
                    leadId,
                    type: "ASSIGNMENT",
                    content: `Counselor assigned via bulk action`,
                    creatorId: session.user.id
                }
            })
        }

        revalidatePath("/dashboard/leads")
        return { success: true, count: leadIds.length }
    } catch (error) {
        console.error("Bulk Assign Counselor Error", error)
        return { success: false, error: "Failed to bulk assign counselor" }
    }
}

