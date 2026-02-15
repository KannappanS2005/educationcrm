"use client"

import { FacultyOverviewCards } from "./analytics/faculty-overview-cards"
import { EnrollmentChart } from "./analytics/enrollment-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { motion } from "framer-motion"

interface FacultyDashboardProps {
    metrics: any
    recentStudents: any[]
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

export function FacultyDashboard({ metrics, recentStudents }: FacultyDashboardProps) {
    const enrollmentData = metrics.monthlyTrends?.map((t: any) => ({
        month: t.month,
        students: t.students
    })) || []

    const overviewData = {
        totalStudents: metrics.totalStudents,
        totalCourses: metrics.totalCourses || 0,
        totalBatches: metrics.totalBatches || 0,
        batchesTaken: metrics.batchesTaken || 0,
        courseNames: metrics.courseNames
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-10"
        >
            <motion.div variants={item}>
                <FacultyOverviewCards data={overviewData} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                <div className="col-span-1">
                    <EnrollmentChart data={enrollmentData} />
                </div>

                <Card className="shadow-2xl border-0 glass overflow-hidden h-full">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                        <CardTitle className="text-xl font-black">Recent Enrollments</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-gray-800/50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Student Name</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                                        <th className="px-6 py-4 text-right text-[11px] font-black text-gray-400 uppercase tracking-widest">Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {recentStudents.map((student: any) => (
                                        <tr key={student.id} className="group hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                                                {student.lead?.name || 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="secondary" className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-bold border-0">
                                                    {student.course?.code}
                                                </Badge>
                                                <p className="text-[10px] font-black text-gray-400 uppercase mt-1">{student.course?.name}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right text-sm text-gray-500 font-bold">
                                                {new Date(student.enrollmentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                        </tr>
                                    ))}
                                    {recentStudents.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-12 text-center text-gray-400 italic">
                                                No recent enrollments found.
                                            </td>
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
