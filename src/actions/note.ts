"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function createNote(data: { title: string; content: string; category: string; priority: string; dueDate?: Date }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" }
        }

        await db.note.create({
            data: {
                title: data.title,
                content: data.content,
                category: data.category,
                priority: data.priority,
                dueDate: data.dueDate,
                userId: session.user.id
            }
        })

        revalidatePath('/dashboard/notes')
        return { success: true }
    } catch (error) {
        console.error("Failed to create note:", error)
        return { success: false, error: "Failed to create note" }
    }
}

export async function deleteNote(noteId: string) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" }
        }

        // Verify ownership
        const note = await db.note.findUnique({
            where: { id: noteId },
            select: { userId: true }
        })

        if (!note || note.userId !== session.user.id) {
            return { success: false, error: "Unauthorized or note not found" }
        }

        await db.note.delete({
            where: { id: noteId }
        })

        revalidatePath('/dashboard/notes')
        return { success: true }
    } catch (error) {
        console.error("Failed to delete note:", error)
        return { success: false, error: "Failed to delete note" }
    }
}

export async function updateNote(noteId: string, data: { title: string; content: string; category: string; priority: string; dueDate?: Date }) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" }
        }

        // Verify ownership
        const note = await db.note.findUnique({
            where: { id: noteId },
            select: { userId: true }
        })

        if (!note || note.userId !== session.user.id) {
            return { success: false, error: "Unauthorized or note not found" }
        }

        await db.note.update({
            where: { id: noteId },
            data: {
                title: data.title,
                content: data.content,
                category: data.category,
                priority: data.priority,
                dueDate: data.dueDate,
                updatedAt: new Date() // Force updatedAt trigger if needed, though prisma handles it
            }
        })

        revalidatePath('/dashboard/notes')
        return { success: true }
    } catch (error) {
        console.error("Failed to update note:", error)
        return { success: false, error: "Failed to update note" }
    }
}

export async function markNoteAsRead(noteId: string) {
    try {
        const session = await getServerSession(authOptions)
        if (!session?.user?.id) {
            return { success: false, error: "Unauthorized" }
        }

        await db.note.update({
            where: { id: noteId },
            data: { isRead: true }
        })

        revalidatePath('/dashboard/notes')
        return { success: true }
    } catch (error) {
        console.error("Failed to mark note as read:", error)
        return { success: false, error: "Failed to mark note as read" }
    }
}
