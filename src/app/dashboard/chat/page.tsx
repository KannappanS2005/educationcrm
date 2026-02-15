import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ChatClient } from "@/components/chat/chat-client"
import { getUsersForChat } from "@/actions/chat"

export default async function ChatPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const users = await getUsersForChat()

    return (
        <div className="h-[calc(100vh-100px)]">
            <h1 className="text-2xl font-bold mb-4">Communication</h1>
            <ChatClient
                currentUser={{
                    id: session.user.id,
                    name: session.user.name,
                    email: session.user.email
                }}
                users={users}
            />
        </div>
    )
}
