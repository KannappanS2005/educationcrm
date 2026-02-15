"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { TestStatus } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function getTestsByFaculty() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return []

    const tests = await db.test.findMany({
        where: {
            batch: {
                course: {
                    facultyId: session.user.id
                }
            }
        },
        include: {
            batch: {
                include: {
                    course: true
                }
            },
            _count: {
                select: { results: true }
            }
        },
        orderBy: {
            date: 'desc'
        }
    })

    return tests
}

export async function createTest(data: {
    title: string
    batchId: string
    date: Date
    totalMarks: number
    duration?: string
    link?: string
    imageUrls?: string[]
    description?: string
}) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    // Verify faculty owns this batch's course
    const batch = await db.batch.findUnique({
        where: { id: data.batchId },
        include: { course: true }
    })

    if (!batch || batch.course.facultyId !== session.user.id) {
        return { success: false, error: "Unauthorized or Batch not found" }
    }

    try {
        const test = await db.test.create({
            data: {
                ...data,
                status: 'PUBLISHED', // Default to published for now
                imageUrls: data.imageUrls || []
            }
        })

        revalidatePath('/dashboard/faculty/tests')
        return { success: true, test }
    } catch (error) {
        console.error("Failed to create test:", error)
        return { success: false, error: "Failed to create test" }
    }
}

export async function getTestById(testId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return null

    const test = await db.test.findUnique({
        where: { id: testId },
        include: {
            batch: {
                include: {
                    students: {
                        include: { lead: true },
                        orderBy: { lead: { name: 'asc' } }
                    },
                    leads: {
                        orderBy: { name: 'asc' }
                    },
                    course: true
                }
            },
            results: true
        }
    })

    if (!test) return null

    // Ensure faculty has access
    if (test.batch.course.facultyId !== session.user.id) return null

    return test
}

export async function updateTestResults(testId: string, results: { attendeeId: string; isLead: boolean; marks: number }[]) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) return { success: false, error: "Unauthorized" }

    try {
        // Use transaction to bulk upsert results
        await db.$transaction(
            results.map(result =>
                db.testResult.upsert({
                    where: result.isLead
                        ? { testId_leadId: { testId, leadId: result.attendeeId } }
                        : { testId_studentId: { testId, studentId: result.attendeeId } },
                    update: {
                        marksObtained: result.marks
                    },
                    create: {
                        testId,
                        marksObtained: result.marks,
                        studentId: result.isLead ? null : result.attendeeId,
                        leadId: result.isLead ? result.attendeeId : null
                    }
                } as any) // Using any as a temporary escape hatch if types are still out of sync
            )
        )

        // Update status to COMPLETED if not already
        await db.test.update({
            where: { id: testId },
            data: { status: 'COMPLETED' }
        })

        revalidatePath(`/dashboard/faculty/tests/${testId}`)
        return { success: true }
    } catch (error) {
        console.error("Failed to update results:", error)
        return { success: false, error: "Failed to update results" }
    }
}
