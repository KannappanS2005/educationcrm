"use server"

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function createBatchSession({
    batchId,
    topic,
    notes
}: {
    batchId: string
    topic?: string
    notes?: string
}) {
    try {
        const now = new Date()
        const startOfDay = new Date(now)
        startOfDay.setHours(0, 0, 0, 0)
        const endOfDay = new Date(now)
        endOfDay.setHours(23, 59, 59, 999)

        const existing = await db.batchSession.findFirst({
            where: {
                batchId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        })

        if (existing) {
            return { success: false, error: "Session already logged for today" }
        }

        const session = await db.batchSession.create({
            data: {
                batchId,
                topic,
                notes,
                date: now // Records the session as happening "now" (today)
            }
        })

        revalidatePath("/dashboard/calendar")
        revalidatePath("/dashboard/faculty")
        return { success: true, data: session }
    } catch (error) {
        console.error("Failed to create batch session:", error)
        return { success: false, error: "Failed to mark session as completed" }
    }
}
