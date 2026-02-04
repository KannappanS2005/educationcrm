import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { Role } from "@prisma/client"
import { StudentsClient } from "@/components/students/students-client"

export default async function StudentsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const userRole = session.user.role as Role

    // Fetch students based on role
    const whereClause: any = {}
    if (userRole === Role.COUNSELOR) {
        whereClause.lead = { counselorId: session.user.id }
    } else if (userRole === Role.FACULTY) {
        whereClause.facultyId = session.user.id
    }

    const students = await db.student.findMany({
        where: whereClause,
        orderBy: { enrollmentDate: 'desc' },
        include: {
            lead: {
                select: {
                    name: true,
                    phone: true,
                    email: true
                }
            },
            course: {
                select: {
                    name: true
                }
            },
            faculty: {
                select: {
                    id: true,
                    name: true
                }
            },
            payments: {
                select: {
                    amount: true
                }
            }
        }
    })

    // Fetch faculty list for assignment (admin only)
    const facultyList = userRole === Role.ADMIN ? await db.user.findMany({
        where: {
            role: Role.FACULTY
        },
        select: {
            id: true,
            name: true
        }
    }) : []

    return (
        <StudentsClient
            initialStudents={students as any}
            facultyList={facultyList as any}
        />
    )
}
