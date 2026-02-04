"use client"

import { cn } from "@/lib/utils"

export type TimeRange = 'today' | 'week' | 'month' | 'year'

interface TimeFilterProps {
    value: TimeRange
    onChange: (value: TimeRange) => void
}

export function TimeFilter({ value, onChange }: TimeFilterProps) {
    const options: { value: TimeRange; label: string }[] = [
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
    ]

    return (
        <div className="inline-flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
            {options.map((option) => (
                <button
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    className={cn(
                        "px-4 py-1.5 text-sm font-medium rounded-md transition-all",
                        value === option.value
                            ? "bg-white text-primary shadow-sm"
                            : "text-gray-600 hover:text-gray-900"
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    )
}
