"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Search, Filter, Download, FileText, IndianRupee, Calendar, ExternalLink } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { logReport } from "@/actions/marketing"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface Payment {
    id: string
    amount: number
    date: string
    method: string
    remarks?: string | null
    student: {
        totalFee: number
        lead: {
            name: string
            email: string | null
        }
        course: {
            code: string
        }
        payments: { amount: number }[]
    }
}

interface PaymentsClientProps {
    payments: Payment[]
}

export function PaymentsClient({ payments }: PaymentsClientProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<"all" | "paid" | "partial">("all")
    const [monthFilter, setMonthFilter] = useState<string>("all")

    // Report Dialog State
    const [reportOpen, setReportOpen] = useState(false)
    const [reportMonth, setReportMonth] = useState<string>("")
    const [reportStatus, setReportStatus] = useState<string>("all")

    // Generate month options (last 12 months)
    const monthOptions = Array.from({ length: 12 }, (_, i) => {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        return {
            value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
            label: d.toLocaleString('default', { month: 'long', year: 'numeric' })
        }
    })

    const filteredPayments = payments.filter(p => {
        const matchesSearch = p.student.lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.student.course.code.toLowerCase().includes(searchQuery.toLowerCase())

        const paymentDate = new Date(p.date)
        const paymentMonthKey = `${paymentDate.getFullYear()}-${String(paymentDate.getMonth() + 1).padStart(2, '0')}`
        const matchesMonth = monthFilter === "all" || paymentMonthKey === monthFilter

        const totalPaid = p.student.payments.reduce((sum, pay) => sum + pay.amount, 0)
        const isFullyPaid = totalPaid >= p.student.totalFee
        const status = isFullyPaid ? "paid" : "partial"
        const matchesStatus = statusFilter === "all" || status === statusFilter

        return matchesSearch && matchesMonth && matchesStatus
    })

    const getStudentStatus = (payment: Payment) => {
        const totalPaid = payment.student.payments.reduce((sum, pay) => sum + pay.amount, 0)
        return totalPaid >= payment.student.totalFee ? "Paid" : "Partial"
    }

    const handleSaveDetails = async () => {
        if (!reportMonth) {
            toast.error("Please select a month")
            return
        }

        // Log the report generation
        await logReport({
            name: `Fee Report - ${monthOptions.find(m => m.value === reportMonth)?.label}`,
            type: "fee_collection",
            params: { month: reportMonth, status: reportStatus }
        })

        // Open Report View
        const url = `/dashboard/fees/reports/view?month=${reportMonth}&status=${reportStatus}`
        window.open(url, '_blank')
        setReportOpen(false)
        toast.success("Report generated and saved to history")
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-emerald-600 rounded-xl shadow-lg shadow-emerald-200 dark:shadow-none animate-bounce-slow">
                            <IndianRupee className="w-6 h-6 text-white" />
                        </div>
                        Payments History
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Manage and track student fee payments
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <Dialog open={reportOpen} onOpenChange={setReportOpen}>
                        <DialogTrigger asChild>
                            <Button className="h-12 px-8 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-orange-200 dark:shadow-none transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Save Details
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[450px] bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl border-white/20 dark:border-slate-800/50 rounded-[2.5rem] shadow-2xl overflow-hidden">
                            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl p-4" />

                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Generate Fee Report</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">
                                    Select the criteria for the fee report you want to save.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-6 py-6 border-y border-slate-100 dark:border-slate-800/50 my-2">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Select Month</label>
                                    <Select value={reportMonth} onValueChange={setReportMonth}>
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
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Student Status</label>
                                    <Select value={reportStatus} onValueChange={setReportStatus}>
                                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-orange-500 font-bold">
                                            <SelectValue placeholder="Select Status" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                                            <SelectItem value="all" className="font-bold">All (Paid & Partial)</SelectItem>
                                            <SelectItem value="paid" className="font-bold">Paid</SelectItem>
                                            <SelectItem value="partial" className="font-bold">Partial</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <DialogFooter className="mt-4 flex flex-col md:flex-row gap-3">
                                <Button
                                    variant="ghost"
                                    onClick={() => setReportOpen(false)}
                                    className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSaveDetails}
                                    className="h-12 px-8 rounded-[1.5rem] bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                                >
                                    <Download className="w-4 h-4" />
                                    Generate PDF
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Filters Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search student or course..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium text-sm"
                    />
                </div>

                <div className="flex gap-4">
                    <Select value={monthFilter} onValueChange={setMonthFilter}>
                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:ring-emerald-500/50 font-bold">
                            <SelectValue placeholder="All Months" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                            <SelectItem value="all" className="font-bold">All Months</SelectItem>
                            {monthOptions.map(m => (
                                <SelectItem key={m.value} value={m.value} className="font-bold">{m.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:ring-emerald-500/50 font-bold">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                            <SelectItem value="all" className="font-bold">All Status</SelectItem>
                            <SelectItem value="paid" className="font-bold text-emerald-600">Paid</SelectItem>
                            <SelectItem value="partial" className="font-bold text-amber-600">Partial</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center justify-end px-4">
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        Showing {filteredPayments.length} transactions
                    </div>
                </div>
            </div>

            {/* Payments Table */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Student</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Course</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Amount</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Date</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Method</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            <AnimatePresence>
                                {filteredPayments.map((payment, i) => (
                                    <motion.tr
                                        key={payment.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.02 }}
                                        className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{payment.student.lead.name}</div>
                                            <div className="text-[10px] font-black text-slate-400 tracking-widest mt-0.5">{payment.student.lead.email || 'NO EMAIL'}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <Badge variant="outline" className="bg-emerald-500/5 text-emerald-600 border-emerald-500/20 font-black text-[10px] uppercase tracking-widest">
                                                {payment.student.course.code}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-sm font-black text-slate-900 dark:text-white">₹{payment.amount.toLocaleString()}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                                {new Date(payment.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
                                                {payment.method}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <Badge className={cn(
                                                "font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-xl",
                                                getStudentStatus(payment) === 'Paid'
                                                    ? 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20'
                                                    : 'bg-amber-500/10 text-amber-600 hover:bg-amber-500/20'
                                            )}>
                                                {getStudentStatus(payment)}
                                            </Badge>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {filteredPayments.length === 0 && (
                    <div className="text-center py-24">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-widest">No Payments Found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Try adjusting your filters or search terms.</p>
                        <button onClick={() => { setSearchQuery(""); setMonthFilter("all"); setStatusFilter("all"); }} className="mt-6 text-emerald-600 font-black uppercase tracking-widest text-xs hover:underline">Reset All Filters</button>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
