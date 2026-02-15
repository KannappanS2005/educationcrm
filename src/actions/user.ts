"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role } from "@prisma/client"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

// Helper to check admin auth
async function checkAdminAuth() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== Role.ADMIN) {
        throw new Error("Unauthorized: Only Admins can manage users")
    }
    return session.user
}

export async function createUser(data: any) {
    await checkAdminAuth()

    try {
        const passwordHash = await bcrypt.hash(data.password, 10)

        const userData: any = {
            name: data.name,
            email: data.email,
            username: data.username || data.email,
            passwordHash: passwordHash,
            role: data.role as Role,
        }

        const user = await db.user.create({
            data: userData
        })

        // If faculty, assign to course
        if (data.role === Role.FACULTY && data.courseId) {
            await db.course.update({
                where: { id: data.courseId },
                data: { facultyId: user.id }
            })
        }

        revalidatePath("/dashboard/users")
        return { success: true, user }
    } catch (error: any) {
        console.error("Create User Error", error)
        return {
            success: false,
            error: error.message || "Failed to create user. Email might already exist."
        }
    }
}

export async function updateUser(userId: string, data: any) {
    await checkAdminAuth()

    try {
        const updateData: any = {
            name: data.name,
            email: data.email,
            username: data.username || data.email,
            role: data.role as Role,
        }

        // Only update password if provided
        if (data.password) {
            updateData.passwordHash = await bcrypt.hash(data.password, 10)
        }

        const user = await db.user.update({
            where: { id: userId },
            data: updateData
        })

        // Handle faculty course assignment
        if (data.role === Role.FACULTY) {
            // Remove from old course
            await db.course.updateMany({
                where: { facultyId: userId },
                data: { facultyId: null }
            })

            // Assign to new course if provided
            if (data.courseId) {
                await db.course.update({
                    where: { id: data.courseId },
                    data: { facultyId: userId }
                })
            }
        }

        revalidatePath("/dashboard/users")
        return { success: true, user }
    } catch (error: any) {
        console.error("Update User Error", error)
        return {
            success: false,
            error: error.message || "Failed to update user."
        }
    }
}

export async function getUserWorkDetails(userId: string, role: string) {
    await checkAdminAuth()

    try {
        const now = new Date()
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

        if (role === Role.COUNSELOR) {
            const totalLeads = await db.lead.count({ where: { counselorId: userId } })
            const convertedStudents = await db.lead.count({ where: { counselorId: userId, status: 'STUDENT' } })

            // Get leads joined this month
            const joinedThisMonth = await db.lead.count({
                where: {
                    counselorId: userId,
                    createdAt: { gte: startOfMonth }
                }
            })

            // Highest source
            const sourceStats = await db.lead.groupBy({
                by: ['source'],
                where: { counselorId: userId },
                _count: { source: true },
                orderBy: { _count: { source: 'desc' } },
                take: 1
            })

            return {
                success: true,
                stats: {
                    totalLeads,
                    convertedStudents,
                    conversionRate: totalLeads > 0 ? Math.round((convertedStudents / totalLeads) * 100) : 0,
                    joinedThisMonth,
                    topSource: sourceStats[0]?.source || 'N/A'
                }
            }
        }

        if (role === Role.FACULTY) {
            const totalStudents = await db.student.count({ where: { facultyId: userId } })
            const activeCourses = await db.course.count({ where: { facultyId: userId } })

            // Demos conducted (Batches of type DEMO assigned to this faculty)
            const demoBatches = await db.batch.count({
                where: {
                    facultyId: userId,
                    type: 'DEMO'
                }
            })

            return {
                success: true,
                stats: {
                    totalStudents,
                    activeCourses,
                    demosConducted: demoBatches
                }
            }
        }

        if (role === Role.FEEMARKETING) {
            // Revenue collected this month
            const paymentsThisMonth = await db.payment.aggregate({
                where: {
                    receivedById: userId,
                    date: { gte: startOfMonth }
                },
                _sum: { amount: true },
                _count: { id: true }
            })

            // Total paid students (unique students who made payments to this user)
            // Prisma aggregate doesn't support distinct count directly on relation easily in one go for this specific query structure without groupBy
            const paidStudentsGroup = await db.payment.groupBy({
                by: ['studentId'],
                where: { receivedById: userId }
            })
            const totalPaidStudents = paidStudentsGroup.length

            // Highest joining source (Revenue based? Or just count of students who paid?)
            // Let's find source of students who paid this user
            // This is complex in prisma, so we'll approximate or fetch and js filter if dataset small, 
            // but for scalability let's do a raw query or simplified query.
            // Simplified: Top Source of leads corresponding to students who paid this user.

            // For now, let's just return Revenue and Transaction Count
            return {
                success: true,
                stats: {
                    revenueThisMonth: paymentsThisMonth._sum.amount || 0,
                    transactionsThisMonth: paymentsThisMonth._count.id,
                    totalPaidStudents: totalPaidStudents
                }
            }
        }

        return { success: true, data: null }
    } catch (error) {
        console.error("Get User Work Details Error", error)
        return { success: false, error: "Failed to fetch work details" }
    }
}

export async function deleteUser(userId: string) {
    await checkAdminAuth()

    try {
        // Check if user has dependencies
        const leadsCount = await db.lead.count({
            where: { counselorId: userId }
        })

        if (leadsCount > 0) {
            return {
                success: false,
                error: `Cannot delete user. They are assigned to ${leadsCount} lead(s). Reassign leads first.`
            }
        }

        // Remove faculty from courses
        await db.course.updateMany({
            where: { facultyId: userId },
            data: { facultyId: null }
        })

        // Delete user
        await db.user.delete({
            where: { id: userId }
        })

        revalidatePath("/dashboard/users")
        return { success: true }
    } catch (error: any) {
        console.error("Delete User Error", error)
        return {
            success: false,
            error: error.message || "Failed to delete user."
        }
    }
}

export async function getUsers() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== Role.ADMIN) {
        return []
    }

    return await db.user.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            courses: {
                select: {
                    id: true,
                    name: true,
                    code: true
                }
            },
            _count: {
                select: {
                    leads: true,          // For counselors
                    studentsAssigned: true, // For faculty
                    batchesAssigned: true  // For faculty
                }
            }
        }
    })
}
