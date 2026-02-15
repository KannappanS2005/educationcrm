"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Download, Loader2, Sparkles } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { motion } from "framer-motion"

export function FeeReportGenerator() {
    const [month, setMonth] = useState<string>("")
    const [status, setStatus] = useState<string>("all")
    const [loading, setLoading] = useState(false)

    // Generate month options (last 12 months)
    const monthOptions = Array.from({ length: 12 }, (_, i) => {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        return {
            value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
            label: d.toLocaleString('default', { month: 'long', year: 'numeric' })
        }
    })

    const handleGenerate = () => {
        if (!month) {
            toast.error("Please select a month")
            return
        }

        // Open the report view in a new window for printing
        const url = `/dashboard/fees/reports/view?month=${month}&status=${status}`
        window.open(url, '_blank')
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl p-8 relative overflow-hidden group"
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />

            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-2xl">
                    <FileText className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                    <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">Fee Analysis</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Monthly Collection</p>
                </div>
            </div>

            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                Generate and export detailed fee collection reports with customized filters for your records.
            </p>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Reporting Period</label>
                    <Select value={month} onValueChange={setMonth}>
                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-orange-500 font-bold">
                            <SelectValue placeholder="Select Month" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                            {monthOptions.map(m => (
                                <SelectItem key={m.value} value={m.value} className="font-bold">{m.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Payment Filter</label>
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-orange-500 font-bold">
                            <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                            <SelectItem value="all" className="font-bold text-slate-900 dark:text-white">All (Paid & Partial)</SelectItem>
                            <SelectItem value="paid" className="font-bold text-emerald-600">Paid Only</SelectItem>
                            <SelectItem value="partial" className="font-bold text-amber-600">Partial Only</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Button
                    className="w-full h-14 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3 mt-4"
                    onClick={handleGenerate}
                >
                    <Download className="w-4 h-4" />
                    Build Report
                </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/50 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Sparkles className="w-3 h-3" />
                Ready to export as PDF
            </div>
        </motion.div>
    )
}
