"use server"

import { db } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import { Role } from "@prisma/client"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

export async function createUser(data: any) {
    const session = await getServerSession(authOptions)

    // Auth Check: Only Owner or Admin can create users
    if (!session?.user || session.user.role !== Role.ADMIN) {
        throw new Error("Unauthorized: Only Admins can create users")
    }

    try {
        const passwordHash = await bcrypt.hash(data.password, 10)

        const user = await db.user.create({
            data: {
                name: data.name,
                email: data.email,
                username: data.email, // Use email as username
                passwordHash: passwordHash,
                role: data.role as Role,
            }
        })

        revalidatePath("/admin/users") // Assuming we'll have a users list page
        return { success: true, user }
    } catch (error) {
        console.error("Create User Error", error)
        return { success: false, error: "Failed to create user. Email might already exist." }
    }
}

export async function getUsers() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== Role.ADMIN) {
        return []
    }

    return await db.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
        }
    })
}
