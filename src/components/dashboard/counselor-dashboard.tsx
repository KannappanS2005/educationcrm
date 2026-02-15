"use client"

import { CounselorOverviewCards } from "./analytics/counselor-overview-cards"
import { EnrollmentChart } from "./analytics/enrollment-chart"
import { StatusPieChart } from "./analytics/status-pie-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

interface CounselorDashboardProps {
    metrics: any
    recentLeads: any[]
    courseStats: any[]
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

export function CounselorDashboard({ metrics, recentLeads, courseStats }: CounselorDashboardProps) {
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

    const overviewData = {
        totalLeads: metrics.totalLeads,
        totalStudents: metrics.totalStudents,
        totalCourses: metrics.totalCourses || 0,
        conversionRate: metrics.conversionRate,
        totalLost: metrics.totalLost,
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-10"
        >
            <motion.div variants={item}>
                <CounselorOverviewCards data={overviewData} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <EnrollmentChart data={enrollmentData} />
                <StatusPieChart data={statusData} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-2">
                <Card className="shadow-2xl border-0 glass overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                        <CardTitle className="text-xl font-black">My Recent Leads</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Name</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Phone</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {recentLeads.map((lead: any) => (
                                        <tr key={lead.id} className="group hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">{lead.name}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="secondary" className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold border-0">
                                                    {lead.interestedCourse?.code || '-'}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 font-medium">{lead.phone}</td>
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
                        <CardTitle className="text-xl font-black">Course Conversions</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto max-h-[400px]">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/50 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Interest</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Enrolled</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Rate</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {courseStats.map((course: any, i: number) => (
                                        <tr key={i} className="group hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white truncate max-w-[150px]" title={course.name}>{course.name}</td>
                                            <td className="px-6 py-4 text-right text-gray-500 dark:text-gray-400 font-bold">{course.activeInterest}</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{course.enrolled}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-black text-xs">
                                                    {course.conversionRate}%
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {courseStats.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">No course data available yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}
