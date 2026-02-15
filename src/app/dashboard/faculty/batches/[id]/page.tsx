import { getBatchById } from "@/actions/batch"
import { BatchDetails } from "@/components/faculty/batch-details"
import { notFound } from "next/navigation"

export default async function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const batch = await getBatchById(id)

    if (!batch) {
        return notFound()
    }

    // Need to serialize dates if passed to client component, but usually Next.js handles simple Date objects in props for Server Components passing to Client Components in recent versions.
    // If not, we might need to map it. Let's try direct pass first.
    // Force rebuild v4
    return <BatchDetails batch={batch} />
}
