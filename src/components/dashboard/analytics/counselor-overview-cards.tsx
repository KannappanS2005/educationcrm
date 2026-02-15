import { StatCard } from "../stat-card"

interface CounselorOverviewCardsProps {
    data: {
        totalLeads: number
        totalStudents: number
        conversionRate: number
        totalLost: number
    }
}

export function CounselorOverviewCards({ data }: CounselorOverviewCardsProps) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
                title="My Leads"
                value={data.totalLeads.toString()}
                iconName="Users"
                description="Assigned to you"
                gradientClass="bg-gradient-to-br from-blue-600 to-indigo-700"
                delay={0}
            />

            <StatCard
                title="My Students"
                value={data.totalStudents.toString()}
                iconName="GraduationCap"
                description="Successfully enrolled"
                gradientClass="bg-gradient-to-br from-emerald-500 to-teal-700"
                delay={0.1}
            />

            <StatCard
                title="Conversion Rate"
                value={`${data.conversionRate}%`}
                iconName="TrendingUp"
                description="Lead to Student"
                gradientClass="bg-gradient-to-br from-cyan-500 to-blue-600"
                delay={0.2}
            />

            <StatCard
                title="Lost Leads"
                value={data.totalLost.toString()}
                iconName="UserX"
                description="Marked as lost"
                gradientClass="bg-gradient-to-br from-rose-500 to-red-700"
                delay={0.3}
            />
        </div>
    )
}
