"use client"

import { OverviewCards } from "./analytics/overview-cards"
import { RevenueChart } from "./analytics/revenue-chart"
import { EnrollmentChart } from "./analytics/enrollment-chart"
import { StatusPieChart } from "./analytics/status-pie-chart"
import { SourceAnalyticsChart } from "./analytics/source-analytics-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

interface AdminDashboardProps {
    metrics: any
    recentLeads: any[]
    topCounselors: any[]
    courseStats: any[]
}

const formatIndianCurrency = (num: number) => {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`
    return `₹${num.toLocaleString('en-IN')}`
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
}

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
}

export function AdminDashboard({ metrics, recentLeads, topCounselors, courseStats }: AdminDashboardProps) {
    const revenueData = metrics.monthlyTrends?.map((t: any) => ({
        month: t.month,
        revenue: t.revenue || 0
    })) || []

    const enrollmentData = metrics.monthlyTrends?.map((t: any) => ({
        month: t.month,
        leads: t.leads,
        students: t.students
    })) || []

    const statusData = [
        { name: 'New', value: metrics.leadsByStatus.NEW || 0, color: '#3b82f6' },
        { name: 'Contacted', value: metrics.leadsByStatus.CONTACTED || 0, color: '#8b5cf6' },
        { name: 'Demo', value: metrics.leadsByStatus.DEMO || 0, color: '#10b981' },
        { name: 'Student', value: metrics.leadsByStatus.STUDENT || 0, color: '#f59e0b' },
        { name: 'Lost', value: metrics.leadsByStatus.LOST || 0, color: '#ef4444' },
    ].filter(d => d.value > 0)

    const sourceData = metrics.leadsBySource?.map((s: any) => ({
        source: s.source,
        count: s.count
    })) || []

    const overviewData = {
        totalLeads: metrics.totalLeads,
        totalStudents: metrics.totalStudents,
        totalRevenue: metrics.revenue.total,
        totalCourses: metrics.totalCourses || 0,
        conversionRate: metrics.conversionRate,
        totalLost: metrics.totalLost,
        pendingRevenue: metrics.revenue.pending
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-10"
        >
            <motion.div variants={item}>
                <OverviewCards data={overviewData} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <EnrollmentChart data={enrollmentData} />
                <StatusPieChart data={statusData} />
                <SourceAnalyticsChart data={sourceData} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <RevenueChart data={revenueData} />
                <Card className="col-span-4 lg:col-span-4 shadow-2xl border-0 glass overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                        <CardTitle className="text-xl font-black">Top Counselors</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="space-y-6">
                            {topCounselors.map((counselor: any, idx: number) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ x: 10 }}
                                    className="flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-blue-500 blur-md opacity-20 group-hover:opacity-40 transition-opacity" />
                                            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black w-10 h-10 rounded-2xl flex items-center justify-center relative z-10 shadow-lg">
                                                {idx + 1}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white">{counselor.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-lg">{counselor.conversions} Won</span>
                                                <span className="text-[10px] text-gray-300">•</span>
                                                <span className="text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-2 py-0.5 rounded-lg">{counselor.lost} Lost</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                                            {counselor.rate}%
                                        </div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                            {counselor.totalLeads} assigned
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-2">
                <Card className="shadow-2xl border-0 glass overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                        <CardTitle className="text-xl font-black">Recent Leads</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Name</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {recentLeads.map((lead: any, i: number) => (
                                        <tr key={lead.id} className="group hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">{lead.name}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="secondary" className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold border-0">
                                                    {lead.interestedCourse?.code || '-'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-right text-sm">
                                                <span className={`status-badge status-${lead.status.toLowerCase()}`}>
                                                    {lead.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-2xl border-0 glass overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                        <CardTitle className="text-xl font-black">Course Performance</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto max-h-[400px]">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/50 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Students</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {courseStats.map((course: any, i: number) => (
                                        <tr key={i} className="group hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-900 dark:text-white">{course.name}</p>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{course.code}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{course.enrolled}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <p className="font-black text-gray-900 dark:text-white">{formatIndianCurrency(course.revenue)}</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}
