"use client"

import { FeeMarketingOverviewCards } from "./analytics/feemarketing-overview-cards"
import { SimpleBarChart } from "./simple-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TimeFilterClient } from "./time-filter-client"
import { formatIndianNumber } from "@/lib/utils"
import { motion } from "framer-motion"

interface FeeMarketingDashboardProps {
    metrics: any
    recentPayments: any[]
    timeRange: string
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

export function FeeMarketingDashboard({ metrics, recentPayments, timeRange }: FeeMarketingDashboardProps) {
    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-10 pt-2"
        >
            <motion.div variants={item}>
                <FeeMarketingOverviewCards data={metrics} />
            </motion.div>

            <motion.div variants={item} className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
                {metrics.monthlyTrends && metrics.monthlyTrends.length > 0 && (
                    <SimpleBarChart
                        data={metrics.monthlyTrends.map((t: any) => ({
                            label: t.month,
                            value: t.revenue,
                            formattedValue: formatIndianNumber(t.revenue)
                        }))}
                        title="Monthly Revenue Collection"
                        description="Track month-on-month growth"
                        valueLabel=""
                    />
                )}

                {metrics.revenueByCourse && (
                    <SimpleBarChart
                        data={metrics.revenueByCourse.map((c: any) => ({
                            label: c.course,
                            value: c.amount,
                            formattedValue: formatIndianNumber(c.amount)
                        }))}
                        title="Revenue by Course"
                        valueLabel=""
                    />
                )}

                {metrics.revenueByMethod && (
                    <SimpleBarChart
                        data={metrics.revenueByMethod.map((m: any) => ({
                            label: m.method.toUpperCase(),
                            value: m.amount,
                            formattedValue: formatIndianNumber(m.amount)
                        }))}
                        title="Collection by Payment Method"
                        valueLabel=""
                    />
                )}

                <Card className="shadow-2xl border-0 glass overflow-hidden h-[450px] flex flex-col">
                    <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-800/50 dark:to-gray-900/50 border-b border-gray-100 dark:border-gray-800 py-4">
                        <CardTitle className="text-xl font-black">Recent Collections</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 overflow-y-auto flex-1">
                        <div className="divide-y divide-gray-100 dark:divide-gray-800">
                            {recentPayments.length > 0 ? recentPayments.map((payment) => (
                                <div key={payment.id} className="p-6 flex justify-between items-center hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-colors group">
                                    <div className="flex flex-col gap-1">
                                        <span className="font-black text-gray-900 dark:text-white group-hover:text-emerald-600 transition-colors">{payment.student.lead.name}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                                                {new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                            </span>
                                            <span className="text-gray-300">•</span>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-lg">
                                                {payment.method}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-1">
                                        <span className="text-lg font-black text-gray-900 dark:text-white">{formatIndianNumber(payment.amount)}</span>
                                        <Badge variant="secondary" className="bg-gray-100 dark:bg-gray-800 text-gray-500 font-bold border-0 text-[10px]">
                                            {payment.student.course.code}
                                        </Badge>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-12 text-center text-gray-400 italic font-medium">No payments recorded.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </motion.div>
    )
}
