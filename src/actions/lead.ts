"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { LeadStatus } from "@prisma/client"

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return { success: false, error: "Unauthorized" }
        }

        await db.lead.update({
            where: { id: leadId },
            data: { status }
        })

        revalidatePath("/dashboard/counselor/leads")
        return { success: true }
    } catch (error) {
        console.error("Failed to update lead status:", error)
        return { success: false, error: "Failed to update status" }
    }
}

export async function addLeadActivity(data: {
    leadId: string
    type: string
    content: string
    updateStatus?: LeadStatus
    nextFollowUp?: Date
}) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return { success: false, error: "Unauthorized" }
        }

        // Create activity
        await db.leadActivity.create({
            data: {
                leadId: data.leadId,
                type: data.type,
                content: data.content,
                creatorId: session.user.id
            }
        })

        // Update lead (status or nextFollowUp)
        if (data.updateStatus || data.nextFollowUp) {
            await db.lead.update({
                where: { id: data.leadId },
                data: {
                    ...(data.updateStatus && { status: data.updateStatus }),
                    ...(data.nextFollowUp && { nextFollowUp: data.nextFollowUp })
                }
            })
        }

        revalidatePath("/dashboard/counselor/leads")
        revalidatePath(`/dashboard/counselor/leads/${data.leadId}`)
        return { success: true }
    } catch (error) {
        console.error("Failed to add activity:", error)
        return { success: false, error: "Failed to add activity" }
    }
}

export async function createLead(data: { name: string; email?: string; phone: string; source?: string; interestedCourseId?: string; status?: LeadStatus }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return { success: false, error: "Unauthorized" }
        }

        await db.lead.create({
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                source: data.source || "Manual",
                status: data.status || "NEW",
                interestedCourseId: data.interestedCourseId,
                counselorId: session.user.role === 'COUNSELOR' ? session.user.id : undefined // Auto-assign if creator is counselor
            }
        })

        revalidatePath("/dashboard/leads")
        revalidatePath("/dashboard/counselor/leads")
        return { success: true }
    } catch (error) {
        console.error("Failed to create lead:", error)
        return { success: false, error: "Failed to create lead" }
    }
}

export async function bulkDeleteLeads(leadIds: string[]) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return { success: false, error: "Unauthorized" }
        }

        await db.lead.deleteMany({
            where: {
                id: {
                    in: leadIds
                }
            }
        })

        revalidatePath("/dashboard/leads")
        revalidatePath("/dashboard/counselor/leads")
        return { success: true }
    } catch (error) {
        console.error("Failed to delete leads:", error)
        return { success: false, error: "Failed to delete leads" }
    }
}

export async function updateLead(leadId: string, data: { name?: string; email?: string; phone?: string; source?: string; courseId?: string }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user) {
            return { success: false, error: "Unauthorized" }
        }

        await db.lead.update({
            where: { id: leadId },
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                source: data.source,
                interestedCourseId: data.courseId,
            }
        })

        revalidatePath("/dashboard/leads")
        revalidatePath("/dashboard/counselor/leads")
        return { success: true }
    } catch (error) {
        console.error("Failed to update lead:", error)
        return { success: false, error: "Failed to update lead" }
    }
}
