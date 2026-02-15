'use server'

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

// Force rebuild after schema update
export async function getFacultyBatches() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return []

    const user = await db.user.findUnique({
        where: { email: session.user.email },
    })

    if (!user) return []

    const batches = await db.batch.findMany({
        where: {
            OR: [
                { course: { facultyId: user.id } },
                { facultyId: user.id }
            ],
            NOT: {
                status: 'ARCHIVED'
            }
        },
        include: {
            course: true,
            students: true,
            leads: true
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return batches
}

export async function getBatchById(batchId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return null

    const batch = await db.batch.findUnique({
        where: { id: batchId },
        include: {
            course: true,
            students: {
                include: {
                    lead: true,
                }
            },
            leads: true, // Critical for Demo batches
            sessions: {
                orderBy: {
                    date: 'desc'
                }
            }
        }
    })

    return batch
}

export async function getStudentsByMonthAndCourse(month: number, year: number, courseId: string) {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0) // Last day of the month

    const students = await db.student.findMany({
        where: {
            courseId: courseId,
            enrollmentDate: {
                gte: startDate,
                lte: endDate,
            },
            // We want to fetch students even if they are in a batch, so we can move them?
            // User said "put feb students to in jan". 
            // If they are already in Jan batch, we shouldn't show them.
            // If they are in Feb batch, and we are in Jan batch view, we might want to "steal" them?
            // For now, let's return all, and UI can indicate status.
        },
        include: {
            course: true,
            faculty: true,
            lead: true,
            batch: true // Include batch info to show where they currently are
        }
    })

    return students
}


export async function createBatch(data: {
    name: string
    courseId: string
    studentIds: string[]
    startDate?: Date
}) {
    try {
        const session = await getServerSession(authOptions)
        const isFaculty = session?.user?.role === 'FACULTY'

        const batch = await db.batch.create({
            data: {
                name: data.name,
                courseId: data.courseId,
                startDate: data.startDate,
                facultyId: isFaculty ? session.user.id : undefined,
                students: {
                    connect: data.studentIds.map(id => ({ id }))
                }
            }
        })
        return { success: true, batch }
    } catch (error) {
        console.error("Failed to create batch:", error)
        return { success: false, error: "Failed to create batch" }
    }
}

export async function addStudentsToBatch(batchId: string, studentIds: string[]) {
    try {
        // This will overwrite their existing batchId with the new batchId
        await db.student.updateMany({
            where: {
                id: { in: studentIds }
            },
            data: {
                batchId: batchId
            }
        })
        return { success: true }
    } catch (error) {
        console.error("Failed to add students to batch:", error)
        return { success: false, error: "Failed to add students to batch" }
    }
}

export async function removeStudentFromBatch(studentId: string) {
    try {
        await db.student.update({
            where: { id: studentId },
            data: { batchId: null }
        })
        return { success: true }
    } catch (error) {
        console.error("Failed to remove student from batch:", error)
        return { success: false, error: "Failed to remove student from batch" }
    }
}

export async function getFacultyCourses() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return []

    const user = await db.user.findUnique({
        where: { email: session.user.email },
    })

    if (!user) return []

    return await db.course.findMany({
        where: {
            facultyId: user.id
        }
    })
}

export async function updateBatchStatus(batchId: string, status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED') {
    try {
        await db.batch.update({
            where: { id: batchId },
            data: { status }
        })
        return { success: true }
    } catch (error) {
        console.error("Failed to update batch status:", error)
        return { success: false, error: "Failed to update batch status" }
    }
}

export async function logBatchSession(batchId: string, date: Date) {
    try {
        const startOfDay = new Date(date)
        startOfDay.setHours(0, 0, 0, 0)
        const endOfDay = new Date(date)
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
            return { success: false, error: "Session already logged for this date" }
        }

        // Create session record for calendar
        await db.batchSession.create({
            data: {
                batchId,
                date
            }
        })

        // Update batch last session
        await db.batch.update({
            where: { id: batchId },
            data: { lastSession: date }
        })

        revalidatePath("/dashboard/calendar")
        revalidatePath(`/dashboard/faculty/batches/${batchId}`)

        return { success: true }
    } catch (error) {
        console.error("Failed to log session:", error)
        return { success: false, error: "Failed to log session" }
    }
}
export async function deleteBatchSession(sessionId: string) {
    try {
        const session = await db.batchSession.findUnique({
            where: { id: sessionId },
            select: { batchId: true }
        })

        if (!session) return { success: false, error: "Session not found" }

        await db.batchSession.delete({
            where: { id: sessionId }
        })

        revalidatePath("/dashboard/calendar")
        revalidatePath(`/dashboard/faculty/batches/${session.batchId}`)

        return { success: true }
    } catch (error) {
        console.error("Failed to delete batch session:", error)
        return { success: false, error: "Failed to delete session" }
    }
}
