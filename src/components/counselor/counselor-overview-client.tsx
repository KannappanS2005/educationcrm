"use client"

import { motion } from "framer-motion"
import { Sparkles, TrendingUp, Clock, Activity, ArrowRight } from "lucide-react"
import Link from "next/link"

interface CounselorOverviewClientProps {
    userName: string | null
}

export function CounselorOverviewClient({ userName }: CounselorOverviewClientProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-10 rounded-[3rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
                <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />

                <div className="relative z-10">
                    <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-4">
                        <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-none animate-bounce-slow">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        Welcome back, {userName?.split(' ')[0]}!
                    </h1>
                    <p className="text-xl text-slate-500 dark:text-slate-400 mt-4 font-medium flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Your performance is looking great today.
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    <Link
                        href="/dashboard/counselor/leads"
                        className="group/btn flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none font-black text-sm active:scale-95"
                    >
                        View My Leads
                        <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="col-span-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl overflow-hidden group"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                                <Activity className="w-5 h-5 text-indigo-500" />
                                Recent Activity
                            </h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Real-time updates</p>
                        </div>
                        <div className="p-2 bg-indigo-500/10 rounded-xl">
                            <TrendingUp className="w-4 h-4 text-indigo-600" />
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-slate-50/50 dark:bg-slate-900/50 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                        <Activity className="w-12 h-12 text-slate-300 mb-4 animate-pulse" />
                        <p className="text-sm font-bold uppercase tracking-widest">Activity Feed Coming Soon</p>
                        <p className="text-[10px] font-black text-slate-300 mt-2">Integrating lead interaction logs...</p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="col-span-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl overflow-hidden group"
                >
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                                <Clock className="w-5 h-5 text-purple-500" />
                                Urgent Follow-ups
                            </h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Immediate actions required</p>
                        </div>
                        <div className="p-2 bg-purple-500/10 rounded-xl">
                            <Sparkles className="w-4 h-4 text-purple-600" />
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-slate-50/50 dark:bg-slate-900/50 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent pointer-events-none" />
                        <Clock className="w-12 h-12 text-slate-300 mb-4 animate-pulse" />
                        <p className="text-sm font-bold uppercase tracking-widest">Tasks Feed Coming Soon</p>
                        <p className="text-[10px] font-black text-slate-300 mt-2">Connecting to your schedule...</p>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    )
}
