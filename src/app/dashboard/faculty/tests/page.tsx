import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { TestsClient } from "@/components/faculty/tests-client"

export const metadata: Metadata = {
    title: "Tests & Assessments",
    description: "Manage tests and assessments",
}


import { getTestsByFaculty } from "@/actions/test"
import { db } from "@/lib/db"

export default async function TestsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'FACULTY') {
        redirect("/dashboard")
    }

    const tests = await getTestsByFaculty()

    // Fetch batches for creating new tests
    const batches = await db.batch.findMany({
        where: {
            status: 'ACTIVE',
            course: {
                facultyId: session.user.id
            }
        },
        select: {
            id: true,
            name: true,
            course: {
                select: {
                    name: true,
                    code: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <TestsClient initialTests={tests} batches={batches} />
        </div>
    )
}
