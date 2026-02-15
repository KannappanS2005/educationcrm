"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { hash, compare } from "bcryptjs"

export async function updateProfile(formData: FormData) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { error: "Unauthorized" }

    const name = formData.get("name") as string
    const bio = formData.get("bio") as string
    const image = formData.get("image") as string // URL from upload

    try {
        await db.user.update({
            where: { id: session.user.id },
            data: {
                name,
                bio,
                image
            }
        })
        revalidatePath("/dashboard/settings")
        revalidatePath("/dashboard") // For sidebar/header avatar
        return { success: true }
    } catch (error) {
        console.error("Profile update error:", error)
        return { error: "Failed to update profile" }
    }
}

export async function changePassword(formData: FormData) {
    const session = await getServerSession(authOptions)
    if (!session?.user) return { error: "Unauthorized" }

    const currentPassword = formData.get("currentPassword") as string
    const newPassword = formData.get("newPassword") as string

    if (!currentPassword || !newPassword) {
        return { error: "Missing fields" }
    }

    try {
        const user = await db.user.findUnique({
            where: { id: session.user.id }
        })

        if (!user || !user.passwordHash) {
            return { error: "User not found or external auth used" }
        }

        const isValid = await compare(currentPassword, user.passwordHash)

        if (!isValid) {
            return { error: "Incorrect current password" }
        }

        const hashedPassword = await hash(newPassword, 12)

        await db.user.update({
            where: { id: session.user.id },
            data: { passwordHash: hashedPassword }
        })

        return { success: true }
    } catch (error) {
        return { error: "Failed to change password" }
    }
}


