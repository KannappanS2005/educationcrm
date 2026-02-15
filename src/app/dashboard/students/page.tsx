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
        // Counselors see students from their own leads only, and NOT handed over
        whereClause.lead = { counselorId: session.user.id }
        whereClause.handedOver = false
    } else if (userRole === Role.FACULTY) {
        // Faculty see only students assigned to them
        whereClause.facultyId = session.user.id
        // Explicitly exclude students in DEMO batches if any (just in case)
        whereClause.batch = {
            isNot: { type: "DEMO" }
        }
    }

    const students = await db.student.findMany({
        where: whereClause,
        orderBy: { enrollmentDate: 'desc' },
        include: {
            lead: {
                select: {
                    name: true,
                    phone: true,
                    email: true,
                    source: true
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
                    id: true,
                    amount: true,
                    date: true,
                    method: true,
                    remarks: true
                },
                orderBy: {
                    date: 'desc'
                }
            },
            feeMarketer: {
                select: {
                    id: true,
                    name: true
                }
            }
        }
    })

    // Fetch faculty list for assignment (admin and counselor)
    const canAssignFaculty = userRole === Role.ADMIN || userRole === Role.COUNSELOR
    const facultyList = canAssignFaculty ? await db.user.findMany({
        where: {
            role: Role.FACULTY
        },
        select: {
            id: true,
            name: true,
            courses: {
                select: {
                    id: true,
                    name: true,
                    code: true
                }
            }
        }
    }) : []

    const feeMarketerList = canAssignFaculty ? await db.user.findMany({
        where: { role: Role.FEEMARKETING },
        select: { id: true, name: true }
    }) : []

    return (
        <StudentsClient
            initialStudents={students as any}
            facultyList={facultyList as any}
            feeMarketerList={feeMarketerList as any}
            hideFees={userRole === Role.COUNSELOR}
            canAssignFaculty={canAssignFaculty}
            userRole={userRole}
        />
    )
}
