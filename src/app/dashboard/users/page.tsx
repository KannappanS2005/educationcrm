import { getUsers } from "@/actions/user"
import { db } from "@/lib/db"
import { UsersClient } from "@/components/users/users-client"

export default async function UsersPage() {
    const users = await getUsers()
    const courses = await db.course.findMany({
        select: {
            id: true,
            name: true,
            code: true
        },
        orderBy: { name: 'asc' }
    })

    return <UsersClient users={users} courses={courses} />
}
