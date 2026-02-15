"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Phone, CheckCircle, Clock, TrendingUp, XCircle } from "lucide-react"
import { motion } from "framer-motion"

interface CounselorStatsProps {
    totalLeads: number
    contactedLeads: number
    convertedLeads: number
    pendingLeads: number
    lostLeads: number
}

export function CounselorStats({ totalLeads, contactedLeads, convertedLeads, pendingLeads, lostLeads }: CounselorStatsProps) {
    const stats = [
        {
            title: "Total Assigned",
            value: totalLeads,
            description: "Leads in your pipeline",
            icon: Users,
            color: "blue",
            delay: 0
        },
        {
            title: "Contacted",
            value: contactedLeads,
            description: `${totalLeads > 0 ? Math.round((contactedLeads / totalLeads) * 100) : 0}% contact rate`,
            icon: Phone,
            color: "purple",
            delay: 0.1
        },
        {
            title: "Converted",
            value: convertedLeads,
            description: "Students enrolled",
            icon: CheckCircle,
            color: "green",
            delay: 0.2
        },
        {
            title: "Pending",
            value: pendingLeads,
            description: "Actions required",
            icon: Clock,
            color: "orange",
            delay: 0.3
        },
        {
            title: "Lost Leads",
            value: lostLeads,
            description: "Marked as lost",
            icon: XCircle,
            color: "rose",
            delay: 0.4
        }
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {stats.map((stat) => (
                <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: stat.delay }}
                >
                    <Card className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/50 shadow-xl hover:shadow-2xl transition-all duration-300 group overflow-hidden relative">
                        <div className={`absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-${stat.color === 'rose' ? 'rose' : stat.color}-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`} />

                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-lg ${stat.color === 'blue' ? 'bg-blue-500/10' :
                                    stat.color === 'purple' ? 'bg-purple-500/10' :
                                        stat.color === 'green' ? 'bg-green-500/10' :
                                            stat.color === 'orange' ? 'bg-orange-500/10' :
                                                'bg-rose-500/10'
                                }`}>
                                <stat.icon className={`h-4 w-4 ${stat.color === 'blue' ? 'text-blue-600' :
                                        stat.color === 'purple' ? 'text-purple-600' :
                                            stat.color === 'green' ? 'text-green-600' :
                                                stat.color === 'orange' ? 'text-orange-600' :
                                                    'text-rose-600'
                                    }`} />
                            </div>
                        </CardHeader>
                        <CardContent className="relative z-10">
                            <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
                                {stat.value}
                            </div>
                            <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3 text-slate-400" />
                                {stat.description}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            ))}
        </div>
    )
}
