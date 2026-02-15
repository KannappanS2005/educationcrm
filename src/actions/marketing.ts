"use server"

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function addPoster(data: { name: string, type: string, imageData: string }) {
    try {
        await db.poster.create({
            data: {
                name: data.name,
                type: data.type,
                imageData: data.imageData
            }
        })
        revalidatePath("/dashboard/marketing/tools")
        return { success: true }
    } catch (error) {
        console.error("Failed to add poster:", error)
        return { success: false, error: "Failed to save poster" }
    }
}

export async function getPosters() {
    try {
        const posters = await db.poster.findMany({
            orderBy: { createdAt: 'desc' }
        })
        return { success: true, data: posters }
    } catch (error) {
        console.error("Failed to fetch posters:", error)
        return { success: false, error: "Failed to fetch posters", data: [] }
    }
}

export async function getPoster(id: string) {
    try {
        const poster = await db.poster.findUnique({
            where: { id }
        })
        return { success: true, data: poster }
    } catch (error) {
        console.error("Failed to fetch poster:", error)
        return { success: false, error: "Failed to fetch poster" }
    }
}

export async function deletePoster(id: string) {
    try {
        await db.poster.delete({
            where: { id }
        })
        revalidatePath("/dashboard/marketing/tools")
        return { success: true }
    } catch (error) {
        return { success: false, error: "Failed to delete poster" }
    }
}

export async function logReport(data: { name: string, type: string, params: any }) {
    try {
        await db.reportLog.create({
            data: {
                name: data.name,
                type: data.type,
                params: data.params
            }
        })
        return { success: true }
    } catch (error) {
        console.error("Failed to log report:", error)
        return { success: false, error: "Failed to log report" }
    }
}

export async function getReportLogs() {
    try {
        const logs = await db.reportLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 20 // Limit to recent 20
        })
        return { success: true, data: logs }
    } catch (error) {
        console.error("Failed to fetch report logs:", error)
        return { success: false, error: "Failed to fetch logs", data: [] }
    }
}

export async function deleteReportLog(id: string) {
    try {
        await db.reportLog.delete({
            where: { id }
        })
        revalidatePath("/dashboard/fees/reports")
        return { success: true }
    } catch (error) {
        console.error("Failed to delete report log:", error)
        return { success: false, error: "Failed to delete report log" }
    }
}
