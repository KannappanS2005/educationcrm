import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { NotesClient } from "@/components/notes/notes-client"

export default async function NotesPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const notes = await db.note.findMany({
        where: {
            userId: session.user.id
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return <NotesClient initialNotes={notes} />
}

