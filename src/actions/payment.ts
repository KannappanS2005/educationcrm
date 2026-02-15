"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role, PaymentMethod } from "@prisma/client"
import { revalidatePath } from "next/cache"

export async function recordPayment(studentId: string, amount: number, method: PaymentMethod, remarks?: string, nextPaymentDate?: Date) {
    const session = await getServerSession(authOptions)
    const userRole = session?.user?.role as Role
    if (!session?.user || (userRole !== Role.ADMIN && userRole !== Role.FEEMARKETING)) {
        throw new Error("Unauthorized")
    }

    try {
        await db.$transaction([
            db.payment.create({
                data: {
                    studentId,
                    amount,
                    method,
                    remarks,
                    receivedById: session.user.id
                }
            }),
            db.student.update({
                where: { id: studentId },
                data: { nextPaymentDate }
            })
        ])

        revalidatePath("/dashboard")
        return { success: true }
    } catch (error) {
        console.error("Payment Error", error)
        return { success: false, error: "Failed to record payment" }
    }
}

export async function getStudentPayments(studentId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return []

    return await db.payment.findMany({
        where: { studentId },
        orderBy: { date: 'desc' },
        include: {
            receivedBy: { select: { name: true } }
        }
    })
}

export async function reschedulePayment(studentId: string, nextPaymentDate: Date, remarks?: string) {
    const session = await getServerSession(authOptions)
    const userRole = session?.user?.role as Role
    if (!session?.user || (userRole !== Role.ADMIN && userRole !== Role.FEEMARKETING)) {
        throw new Error("Unauthorized")
    }

    try {
        await db.student.update({
            where: { id: studentId },
            data: { nextPaymentDate }
        })

        // Optional: Log activity or note if needed, but for now just update date.

        revalidatePath("/dashboard")
        return { success: true }
    } catch (error) {
        console.error("Reschedule Error", error)
        return { success: false, error: "Failed to reschedule payment" }
    }
}
