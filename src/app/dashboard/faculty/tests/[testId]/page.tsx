
import { Metadata } from "next"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { getTestById } from "@/actions/test"
import { TestGradingClient } from "@/components/faculty/test-grading-client"

export const metadata: Metadata = {
    title: "Test Details & Grading",
}

interface TestPageProps {
    params: Promise<{
        testId: string
    }>
}

export default async function TestPage({ params }: TestPageProps) {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'FACULTY') {
        redirect("/dashboard")
    }

    const { testId } = await params
    const test = await getTestById(testId)

    if (!test) {
        notFound()
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <TestGradingClient test={test} />
        </div>
    )
}
