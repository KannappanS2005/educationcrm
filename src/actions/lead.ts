"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { LeadStatus, Role } from "@prisma/client"
import { revalidatePath } from "next/cache"

// Helper to check permission
async function checkAuth(allowedRoles?: Role[]) {
    const session = await getServerSession(authOptions)
    if (!session?.user) throw new Error("Unauthorized")

    if (allowedRoles && !allowedRoles.includes(session.user.role as Role)) {
        throw new Error("Forbidden: Insufficient Permissions")
    }
    return session.user
}

export async function createLead(data: any) {
    const user = await checkAuth([Role.ADMIN, Role.COUNSELOR, Role.FEEMARKETING])

    try {
        const lead = await db.lead.create({
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                status: LeadStatus.NEW,
                source: data.source || "DIRECT",
                interestedCourseId: data.courseId,
                joinedAt: new Date(),
                activities: {
                    create: {
                        type: "STATUS_CHANGE",
                        content: "Lead created manually",
                        creatorId: user.id
                    }
                }
            }
        })
        revalidatePath("/dashboard/leads")
        return { success: true, lead }
    } catch (error) {
        console.error("Create Lead Error", error)
        return { success: false, error: "Failed to create lead" }
    }
}

export async function updateLeadStatus(leadId: string, newStatus: LeadStatus) {
    const user = await checkAuth([Role.ADMIN, Role.COUNSELOR])

    try {
        await db.$transaction(async (tx) => {
            const oldLead = await tx.lead.findUnique({ where: { id: leadId } })

            await tx.lead.update({
                where: { id: leadId },
                data: { status: newStatus }
            })

            await tx.leadActivity.create({
                data: {
                    leadId,
                    type: "STATUS_CHANGE",
                    content: `Status changed from ${oldLead?.status} to ${newStatus}`,
                    creatorId: user.id
                }
            })
        })
        revalidatePath("/dashboard/leads")
        return { success: true }
    } catch (error) {
        return { success: false, error: "Failed to update status" }
    }
}

export async function getLeads(filters?: any) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return []

    const whereClause: any = {}

    // Counselor sees only assigned
    if (session.user.role === Role.COUNSELOR) {
        whereClause.counselorId = session.user.id
    }

    // Filters
    if (filters?.status) whereClause.status = filters.status
    if (filters?.search) {
        whereClause.OR = [
            { name: { contains: filters.search, mode: 'insensitive' } },
            { phone: { contains: filters.search } }
        ]
    }

    return await db.lead.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        include: {
            interestedCourse: true,
            counselor: { select: { name: true } }
        }
    })
}

export async function syncLeadsFromSheet() {
    const user = await checkAuth([Role.ADMIN])

    try {
        // Import the sync services
        const { fetchSheetRows } = await import("@/services/sheets-reader")
        const { syncLeads } = await import("@/services/sync-service")

        // Get spreadsheet ID from environment variable
        const spreadsheetId = process.env.GOOGLE_SHEET_ID
        if (!spreadsheetId) {
            return {
                success: false,
                error: "Google Sheet ID not configured. Please set GOOGLE_SHEET_ID in your .env file"
            }
        }

        // Fetch rows from Google Sheets
        const rows = await fetchSheetRows(spreadsheetId)

        // Sync the leads
        const result = await syncLeads(rows, user.id)

        revalidatePath("/dashboard/leads")
        return {
            success: true,
            added: result.added,
            duplicates: result.duplicates,
            total: result.total,
            errors: result.errors
        }
    } catch (error: any) {
        console.error("Sync Error", error)
        return {
            success: false,
            error: error.message || "Failed to sync leads from Google Sheets"
        }
    }
}
