"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { AttendanceStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"

const normalizeDate = (date: Date) => {
    const d = new Date(date)
    d.setHours(12, 0, 0, 0)
    return d
}

export async function getBatchAttendance(batchId: string, date: Date) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return []

    const validDate = normalizeDate(date)
    const startOfDay = new Date(validDate)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(validDate)
    endOfDay.setHours(23, 59, 59, 999)

    const attendance = await db.attendance.findMany({
        where: {
            batchId,
            date: {
                gte: startOfDay,
                lte: endOfDay
            }
        },
        include: {
            student: {
                include: {
                    lead: true
                }
            },
            lead: true
        }
    })

    return attendance
}

export async function upsertAttendance(data: {
    batchId: string
    courseId: string
    date: Date
    records: { studentId?: string; leadId?: string; status: AttendanceStatus }[]
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    const user = await db.user.findUnique({
        where: { email: session.user.email },
    })

    if (!user) return { success: false, error: "User not found" }

    try {
        const validDate = normalizeDate(data.date)

        await db.$transaction(
            data.records.map(record => {
                if (record.studentId) {
                    return db.attendance.upsert({
                        where: {
                            studentId_date_batchId: {
                                studentId: record.studentId,
                                date: validDate,
                                batchId: data.batchId
                            }
                        },
                        update: {
                            status: record.status,
                            markedById: user.id,
                            courseId: data.courseId,
                        },
                        create: {
                            studentId: record.studentId,
                            date: validDate,
                            batchId: data.batchId,
                            courseId: data.courseId,
                            status: record.status,
                            markedById: user.id
                        }
                    })
                } else if (record.leadId) {
                    return db.attendance.upsert({
                        where: {
                            leadId_date_batchId: {
                                leadId: record.leadId,
                                date: validDate,
                                batchId: data.batchId
                            }
                        },
                        update: {
                            status: record.status,
                            markedById: user.id,
                            courseId: data.courseId,
                        },
                        create: {
                            leadId: record.leadId,
                            date: validDate,
                            batchId: data.batchId,
                            courseId: data.courseId,
                            status: record.status,
                            markedById: user.id
                        }
                    })
                } else {
                    throw new Error("Record must have studentId or leadId")
                }
            })
        )

        return { success: true }
    } catch (error) {
        console.error("Failed to mark attendance:", error)
        return { success: false, error: "Failed to mark attendance" }
    }
}

export async function deleteBatchAttendance(batchId: string, date: Date) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    try {
        const validDate = normalizeDate(date)
        const startOfDay = new Date(validDate)
        startOfDay.setHours(0, 0, 0, 0)

        const endOfDay = new Date(validDate)
        endOfDay.setHours(23, 59, 59, 999)

        const result = await db.attendance.deleteMany({
            where: {
                batchId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        })

        // Also delete any associated BatchSession for the same date/batch
        await db.batchSession.deleteMany({
            where: {
                batchId,
                date: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        })

        console.log(`Deleted ${result.count} attendance records and sessions for batch ${batchId} on ${validDate.toISOString()}`)

        revalidatePath("/dashboard/faculty/attendance")
        revalidatePath("/dashboard/calendar")
        return { success: true, count: result.count }
    } catch (error) {
        console.error("Failed to delete attendance:", error)
        return { success: false, error: "Failed to delete attendance" }
    }
}

export async function getBatchAttendanceHistory(batchId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return []

    try {
        // We want to find unique dates for this batch that have attendance marked
        // Since sqlite/postgresql might handle date truncation differently, we process in memory or use a raw query if needed.
        // For Prisma, we can find many and then group in JS if needed, but groupBy is better.

        const attendance = await db.attendance.findMany({
            where: { batchId },
            select: { date: true, status: true },
            orderBy: { date: 'desc' }
        })

        // Group by date (normalized to day)
        const historyMap = new Map<string, { date: Date; present: number; absent: number; total: number }>()

        attendance.forEach(record => {
            const dateStr = record.date.toISOString().split('T')[0]
            if (!historyMap.has(dateStr)) {
                historyMap.set(dateStr, { date: record.date, present: 0, absent: 0, total: 0 })
            }
            const item = historyMap.get(dateStr)!
            item.total++
            if (record.status === 'PRESENT') item.present++
            if (record.status === 'ABSENT') item.absent++
        })

        return Array.from(historyMap.values()).slice(0, 30) // Last 30 sessions
    } catch (error) {
        console.error("Failed to fetch attendance history:", error)
        return []
    }
}

export async function deleteAttendanceRecord(data: {
    batchId: string
    date: Date
    studentId?: string
    leadId?: string
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    try {
        const validDate = normalizeDate(data.date)

        await db.attendance.deleteMany({
            where: {
                batchId: data.batchId,
                date: validDate,
                OR: [
                    { studentId: data.studentId || undefined },
                    { leadId: data.leadId || undefined }
                ]
            }
        })

        return { success: true }
    } catch (error) {
        console.error("Failed to delete single attendance record:", error)
        return { success: false, error: "Failed to delete record" }
    }
}
