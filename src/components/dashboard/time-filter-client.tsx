"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { TimeFilter, TimeRange } from "./time-filter"

export function TimeFilterClient({ currentRange }: { currentRange: TimeRange }) {
    const router = useRouter()
    const searchParams = useSearchParams()

    const handleChange = (newRange: TimeRange) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('timeRange', newRange)
        router.push(`?${params.toString()}`)
    }

    return <TimeFilter value={currentRange} onChange={handleChange} />
}
