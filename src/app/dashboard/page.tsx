import { getDashboardMetrics } from "@/services/metrics-service"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Role } from "@prisma/client"
import { Users, GraduationCap, DollarSign, TrendingUp } from "lucide-react"

async function StatCard({ title, value, icon: Icon, desc }: any) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {desc && <p className="text-xs text-muted-foreground mt-1">{desc}</p>}
            </CardContent>
        </Card>
    )
}

export default async function DashboardPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const metrics = await getDashboardMetrics(session.user.id, session.user.role as Role)
    const role = session.user.role

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <p className="text-muted-foreground">Welcome back, {session.user.name}</p>
            </div>

            {/* 4 Key Metrics Row */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title={role === 'FACULTY' ? "My Students" : "Total Leads"}
                    value={role === 'FACULTY' ? metrics.totalStudents : metrics.totalLeads}
                    icon={Users}
                    desc={role === 'COUNSELOR' ? "In your pipeline" : "Across all statuses"}
                />
                <StatCard
                    title="Active Students"
                    value={metrics.totalStudents}
                    icon={GraduationCap}
                    desc="Currently enrolled"
                />
                <StatCard
                    title="Conversion Rate"
                    value={`${metrics.conversionRate}%`}
                    icon={TrendingUp}
                    desc="Leads to Students"
                />
                {/* Only show Revenue to Admin/Owner/Fee */}
                {['OWNER', 'ADMIN', 'FEEMARKETING'].includes(role) && (
                    <StatCard
                        title="Total Revenue"
                        value={`₹${metrics.revenue.collected.toLocaleString()}`}
                        icon={DollarSign}
                        desc={`Pending: ₹${metrics.revenue.pending.toLocaleString()}`}
                    />
                )}
            </div>

            {/* Role specifics can go here (Charts, Recent Activity, etc.) */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Conversion Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px] flex items-center justify-center text-muted-foreground border border-dashed rounded-md">
                            Chart Area (Coming Soon)
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px] flex items-center justify-center text-muted-foreground border border-dashed rounded-md">
                            Activity Feed (Coming Soon)
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
