"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, GraduationCap, Calendar, CheckCircle2 } from "lucide-react"
import { createBatchSession } from "@/actions/batch-session"
import { toast } from "sonner"

import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface BatchCardProps {
    batch: any
}

export function BatchCard({ batch }: BatchCardProps) {
    const [loading, setLoading] = useState(false)
    const [markedToday, setMarkedToday] = useState(false)

    const isCompleted = batch.status === 'COMPLETED'
    const isDemo = batch.type === 'DEMO'

    const handleMarkSession = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (loading || isCompleted || markedToday) return

        setLoading(true)
        try {
            const result = await createBatchSession({ batchId: batch.id })
            if (result.success) {
                toast.success("Session Marked", {
                    description: "Today's meeting has been recorded.",
                    className: "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                })
                setMarkedToday(true)
            } else {
                toast.error("Failed to mark session", { description: result.error })
            }
        } catch (err) {
            toast.error("Error", { description: "Something went wrong" })
        } finally {
            setLoading(false)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="relative group"
        >
            <Link href={`/dashboard/faculty/batches/${batch.id}`} className="block">
                <div className={cn(
                    "relative overflow-hidden rounded-[2rem] border transition-all duration-500 shadow-xl backdrop-blur-xl p-6 h-full",
                    isCompleted
                        ? "bg-slate-100/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 grayscale"
                        : (isDemo
                            ? "bg-amber-500/5 dark:bg-amber-500/10 border-amber-200/50 dark:border-amber-800/30 hover:shadow-amber-200/20 dark:hover:shadow-amber-900/10"
                            : "bg-indigo-500/5 dark:bg-indigo-500/10 border-indigo-200/50 dark:border-indigo-800/30 hover:shadow-indigo-200/20 dark:hover:shadow-indigo-900/10"
                        )
                )}>
                    {/* Decorative Background Elements */}
                    <div className={cn(
                        "absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-20 transition-transform duration-700 group-hover:scale-150",
                        isDemo ? "bg-orange-500" : "bg-indigo-500"
                    )} />

                    <div className="flex items-center justify-between mb-6 relative z-10">
                        <div className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                            isDemo
                                ? "bg-orange-500/10 text-orange-600 border border-orange-200/50"
                                : "bg-indigo-500/10 text-indigo-600 border border-indigo-200/50"
                        )}>
                            {isDemo ? 'Demo Session' : 'Regular Batch'}
                        </div>
                        {isCompleted && (
                            <div className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                Completed
                            </div>
                        )}
                    </div>

                    <div className="space-y-4 relative z-10">
                        <h3 className={cn(
                            "text-2xl font-black tracking-tight",
                            isCompleted ? "text-slate-500" : "text-slate-900 dark:text-white"
                        )}>
                            {batch.name}
                        </h3>

                        <div className="flex items-baseline gap-2">
                            <span className={cn(
                                "text-4xl font-black tracking-tighter",
                                isCompleted ? "text-slate-400" : (isDemo ? "text-orange-600" : "text-indigo-600")
                            )}>
                                {isDemo ? (batch.leads?.length || 0) : batch.students.length}
                            </span>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                {isDemo ? 'Leads' : 'Students'}
                            </span>
                        </div>

                        <div className="space-y-2 pt-2">
                            <div className="flex items-center gap-3 text-sm font-bold text-slate-600 dark:text-slate-400 bg-white/40 dark:bg-slate-900/40 p-3 rounded-xl border border-white/20 dark:border-slate-800/50">
                                <GraduationCap className="h-4 w-4 text-slate-400" />
                                <span className="truncate">{batch.course.name}</span>
                                <Badge variant="secondary" className="ml-auto bg-slate-100 dark:bg-slate-800 text-[10px] font-black">
                                    {batch.course.code}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-2 px-1 text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">
                                <Calendar className="h-3 w-3" />
                                Started {new Date(batch.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    </div>

                    {/* Action Overlay */}
                    {!isCompleted && (
                        <div className="mt-6 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100">
                            <Button
                                size="sm"
                                variant={markedToday ? "secondary" : "default"}
                                className={cn(
                                    "w-full h-10 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg transition-all active:scale-95",
                                    markedToday
                                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200"
                                        : (isDemo ? "bg-orange-600 hover:bg-orange-700" : "bg-indigo-600 hover:bg-indigo-700")
                                )}
                                onClick={handleMarkSession}
                                disabled={loading || markedToday}
                            >
                                {loading ? (
                                    <span className="animate-pulse">Marking...</span>
                                ) : (
                                    markedToday ? (
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4" />
                                            Marked for Today
                                        </div>
                                    ) : "Log Today's Meeting"
                                )}
                            </Button>
                        </div>
                    )}
                </div>
            </Link>
        </motion.div>
    )
}
