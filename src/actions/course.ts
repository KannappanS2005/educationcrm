'use server'

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"

export async function updateCourse(courseId: string, data: { name: string; code: string; fees: number; duration?: string; description?: string }) {
    console.log('[updateCourse] Received data:', { courseId, duration: data.duration, ...data })
    try {
        const result = await db.course.update({
            where: { id: courseId },
            data: {
                name: data.name,
                code: data.code,
                fees: data.fees,
                duration: data.duration,
                description: data.description
            }
        })
        console.log('[updateCourse] DB update success:', result)
        revalidatePath('/dashboard/courses')
        revalidatePath('/dashboard/faculty/courses')
        return { success: true }
    } catch (error) {
        console.error('[updateCourse] Failed to update course:', error)
        return { success: false, error: 'Failed to update course' }
    }
}

export async function createCourse(data: { name: string; code: string; fees: number; duration?: string; description?: string }) {
    try {
        await db.course.create({
            data: {
                name: data.name,
                code: data.code,
                fees: data.fees,
                description: data.description,
                duration: data.duration || "6 months"
            }
        })
        revalidatePath('/dashboard/courses')
        return { success: true }
    } catch (error) {
        console.error('Failed to create course:', error)
        return { success: false, error: 'Failed to create course' }
    }
}
