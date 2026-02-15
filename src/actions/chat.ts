"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function sendMessage(formData: FormData) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { error: "Unauthorized" }

    const content = formData.get("content") as string
    const receiverId = formData.get("receiverId") as string
    const attachmentUrl = formData.get("attachmentUrl") as string
    const attachmentType = formData.get("attachmentType") as string

    if (!content && !attachmentUrl) return { error: "Message cannot be empty" }

    try {
        await db.message.create({
            data: {
                content: content || "",
                senderId: session.user.id,
                receiverId,
                attachmentUrl,
                attachmentType
            }
        })

        revalidatePath("/dashboard/chat")
        return { success: true }
    } catch (error) {
        console.error("Failed to send message:", error)
        return { error: "Failed to send message" }
    }
}

export async function getConversation(otherUserId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return []

    try {
        // Mark messages as read when fetched
        await db.message.updateMany({
            where: {
                senderId: otherUserId,
                receiverId: session.user.id,
                read: false
            },
            data: { read: true }
        })

        const messages = await db.message.findMany({
            where: {
                OR: [
                    { senderId: session.user.id, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: session.user.id }
                ]
            },
            orderBy: { createdAt: 'asc' },
            include: {
                sender: { select: { name: true, role: true } },
                receiver: { select: { name: true } }
            }
        })

        // revalidatePath("/dashboard/chat")
        return messages
    } catch (error) {
        console.error("Failed to fetch messages:", error)
        return []
    }
}

export async function getUsersForChat() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return []

    try {
        const users = await db.user.findMany({
            where: {
                id: { not: session.user.id }
            },
            select: {
                id: true,
                name: true,
                role: true,
                email: true
            }
        })
        return users
    } catch (error) {
        console.error("Failed to fetch users:", error)
        return []
    }
}

export async function getUnreadCounts() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return {}

    try {
        const unreadMessages = await db.message.groupBy({
            by: ['senderId'],
            where: {
                receiverId: session.user.id,
                read: false
            },
            _count: {
                id: true
            }
        })

        const counts: Record<string, number> = {}
        unreadMessages.forEach(msg => {
            counts[msg.senderId] = msg._count.id
        })

        return counts
    } catch (error) {
        console.error("Failed to fetch unread counts:", error)
        return {}
    }
}

export async function getTotalUnreadCount() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return 0

    try {
        const count = await db.message.count({
            where: {
                receiverId: session.user.id,
                read: false
            }
        })
        return count
    } catch (error) {
        console.error("Failed to fetch total unread count:", error)
        return 0
    }
}

export async function markConversationAsRead(senderId: string) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { error: "Unauthorized" }

    try {
        await db.message.updateMany({
            where: {
                senderId: senderId,
                receiverId: session.user.id,
                read: false
            },
            data: {
                read: true
            }
        })

        // revalidatePath("/dashboard/chat")
        return { success: true }
    } catch (error) {
        console.error("Failed to mark messages as read:", error)
        return { error: "Failed to update messages" }
    }
}

export async function getLastMessages() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return {}

    try {
        // Fetch recent messages involving the user
        const messages = await db.message.findMany({
            where: {
                OR: [
                    { senderId: session.user.id },
                    { receiverId: session.user.id }
                ]
            },
            orderBy: { createdAt: 'desc' },
            // Take enough to likely cover all active conversations
            take: 200,
            select: {
                id: true,
                content: true,
                createdAt: true,
                senderId: true,
                receiverId: true,
                attachmentType: true,
                read: true
            }
        })

        const lastMessages: Record<string, any> = {}

        for (const msg of messages) {
            const partnerId = msg.senderId === session.user.id ? msg.receiverId : msg.senderId

            // Only keep the first (latest) message for each partner
            if (!lastMessages[partnerId]) {
                lastMessages[partnerId] = {
                    id: msg.id,
                    content: msg.content,
                    createdAt: msg.createdAt,
                    isMe: msg.senderId === session.user.id,
                    attachmentType: msg.attachmentType,
                    read: msg.read
                }
            }
        }

        return lastMessages
    } catch (error) {
        console.error("Failed to fetch last messages:", error)
        return {}
    }
}
