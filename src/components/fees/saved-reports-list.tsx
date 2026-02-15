"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Trash2, FileText, Calendar, ShieldCheck, Clock } from "lucide-react"
import { deleteReportLog } from "@/actions/marketing"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface ReportLog {
    id: string
    name: string
    type: string
    params: any
    createdAt: Date
}

export function SavedReportsList({ logs }: { logs: ReportLog[] }) {
    const router = useRouter()
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (!confirm("Are you sure you want to delete this report from history?")) return

        setDeletingId(id)
        const result = await deleteReportLog(id)
        setDeletingId(null)

        if (result.success) {
            toast.success("Report deleted from history")
            router.refresh()
        } else {
            toast.error("Failed to delete report")
        }
    }

    if (logs.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-12 text-center bg-white/30 dark:bg-slate-900/30 backdrop-blur-md rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800"
            >
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-sm font-black uppercase tracking-widest text-slate-400 italic">
                    No reports saved yet. Generate one from the Payments page using "Save Details".
                </p>
            </motion.div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
                {logs.map((log, i) => (
                    <motion.div
                        key={log.id}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                        transition={{ delay: i * 0.05 }}
                        className="group relative bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl p-6 hover:shadow-2xl transition-all overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-500" />

                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl">
                                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                            </div>
                            <button
                                onClick={(e) => handleDelete(log.id, e)}
                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all"
                                title="Delete Report"
                                disabled={deletingId === log.id}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white truncate group-hover:text-emerald-600 transition-colors tracking-tight" title={log.name}>
                                    {log.name}
                                </h4>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="px-3 py-1 bg-white/60 dark:bg-slate-800/60 rounded-full text-[8px] font-black uppercase tracking-widest text-slate-500 border border-white/40 dark:border-slate-700/40">
                                        {log.params?.status === 'not_paid' ? 'Not Paid' : (log.params?.status || 'All Status')}
                                    </span>
                                    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 tracking-widest uppercase">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(log.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                                    </div>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full h-12 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/20 font-black uppercase tracking-widest text-[10px] group/btn transition-all"
                                asChild
                            >
                                <a href={`/dashboard/fees/reports/view?month=${log.params?.month}&status=${log.params?.status}`} target="_blank" rel="noopener noreferrer">
                                    <Download className="w-3.5 h-3.5 mr-2 group-hover/btn:scale-110 transition-transform text-emerald-600" />
                                    Download PDF
                                </a>
                            </Button>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    )
}
