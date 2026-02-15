import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { SettingsClient } from "@/components/settings/settings-client"

export default async function SettingsPage() {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
        redirect("/login")
    }

    const user = await db.user.findUnique({
        where: { id: session.user.id },
    })

    if (!user) {
        return <div>User not found</div>
    }

    const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        bio: user.bio,
        role: user.role,
        preferences: (user.preferences as any) || {}
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <SettingsClient user={userData} />
        </div>
    )
}
