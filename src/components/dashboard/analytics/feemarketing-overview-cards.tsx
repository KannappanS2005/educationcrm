import { StatCard } from "../stat-card"
import { formatIndianNumber } from "@/lib/utils"

interface FeeMarketingOverviewCardsProps {
    data: {
        totalStudents: number
        revenue: {
            total: number
            collected: number
            pending: number
        }
    }
}

export function FeeMarketingOverviewCards({ data }: FeeMarketingOverviewCardsProps) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title="Total Students"
                value={data.totalStudents.toString()}
                iconName="GraduationCap"
                description="Currently enrolled"
                gradientClass="bg-gradient-to-br from-blue-600 to-indigo-700"
                delay={0}
            />

            <StatCard
                title="Total Target Revenue"
                value={formatIndianNumber(data.revenue.total)}
                iconName="DollarSign"
                description="Full course fees"
                gradientClass="bg-gradient-to-br from-purple-600 to-violet-800"
                delay={0.1}
            />

            <StatCard
                title="Revenue Collected"
                value={formatIndianNumber(data.revenue.collected)}
                iconName="CheckCircle"
                description="Payments received"
                gradientClass="bg-gradient-to-br from-emerald-500 to-teal-700"
                delay={0.2}
            />

            <StatCard
                title="Pending Fees"
                value={formatIndianNumber(data.revenue.pending)}
                iconName="Clock"
                description="Outstanding balance"
                gradientClass="bg-gradient-to-br from-rose-500 to-red-700"
                delay={0.3}
            />
        </div>
    )
}
