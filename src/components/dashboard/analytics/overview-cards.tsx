import { StatCard } from "../stat-card"

interface OverviewCardsProps {
    data: {
        totalLeads: number
        totalStudents: number
        totalRevenue: number
        totalCourses: number
        conversionRate: number
        totalLost: number
        pendingRevenue: number
    }
}

const formatIndianCurrency = (num: number) => {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`
    return `₹${num.toLocaleString('en-IN')}`
}

export function OverviewCards({ data }: OverviewCardsProps) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title="Total Leads"
                value={data.totalLeads.toString()}
                iconName="Users"
                description={`${data.totalLost} marked as lost`}
                gradientClass="bg-gradient-to-br from-blue-600 to-indigo-700"
                delay={0}
            />

            <StatCard
                title="Total Enrollment"
                value={data.totalStudents.toString()}
                iconName="GraduationCap"
                description={`${data.conversionRate}% conversion rate`}
                gradientClass="bg-gradient-to-br from-emerald-500 to-teal-700"
                delay={0.1}
            />

            <StatCard
                title="Total Revenue"
                value={formatIndianCurrency(data.totalRevenue)}
                iconName="DollarSign"
                description={`${formatIndianCurrency(data.pendingRevenue)} pending`}
                gradientClass="bg-gradient-to-br from-amber-500 to-orange-700"
                delay={0.2}
            />

            <StatCard
                title="Active Courses"
                value={data.totalCourses.toString()}
                iconName="BookOpen"
                description="Across all categories"
                gradientClass="bg-gradient-to-br from-purple-600 to-violet-800"
                delay={0.3}
            />
        </div>
    )
}
