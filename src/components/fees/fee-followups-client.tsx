"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, AlertCircle, Phone, MessageSquare, IndianRupee, Clock, CheckCircle2, MoreHorizontal, Mail } from "lucide-react"
import { ManageFeesDialog } from "@/components/students/manage-fees-dialog"
import { StudentDetailsDialog } from "@/components/students/student-details-dialog"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

interface FeeStudent {
    id: string
    name: string
    phone: string
    email: string | null
    courseName: string
    totalFee: number
    payments: any[]
    nextPaymentDate: Date | string | null
    enrollmentDate: Date | string
    lead: any
    course: any
    faculty: any
}

interface FeeFollowupsClientProps {
    overdueStudents: FeeStudent[]
    todayStudents: FeeStudent[]
    upcomingStudents: FeeStudent[]
}

export function FeeFollowupsClient({ overdueStudents, todayStudents, upcomingStudents }: FeeFollowupsClientProps) {
    const [selectedStudent, setSelectedStudent] = useState<FeeStudent | null>(null)
    const [manageFeesOpen, setManageFeesOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [detailStudent, setDetailStudent] = useState<FeeStudent | null>(null)

    const handleManageFees = (e: React.MouseEvent, student: FeeStudent) => {
        e.stopPropagation()
        const dialogStudent = {
            id: student.id,
            name: student.name,
            totalFee: student.totalFee,
            payments: student.payments,
            nextPaymentDate: student.nextPaymentDate
        }
        setSelectedStudent(student)
        setManageFeesOpen(true)
    }

    const handleCardClick = (student: FeeStudent) => {
        setDetailStudent(student)
        setDetailsOpen(true)
    }

    const renderColumn = (title: string, students: FeeStudent[], type: 'overdue' | 'today' | 'upcoming', index: number) => {
        const styles = {
            overdue: {
                bg: "bg-red-50/20 dark:bg-red-950/10",
                border: "border-red-200/50 dark:border-red-800/20",
                header: "bg-red-500 text-white shadow-red-200",
                iconBg: "bg-red-400",
                accent: "red",
                emptyIcon: AlertCircle
            },
            today: {
                bg: "bg-blue-50/20 dark:bg-blue-950/10",
                border: "border-blue-200/50 dark:border-blue-800/20",
                header: "bg-blue-500 text-white shadow-blue-200",
                iconBg: "bg-blue-400",
                accent: "blue",
                emptyIcon: Calendar
            },
            upcoming: {
                bg: "bg-emerald-50/20 dark:bg-emerald-950/10",
                border: "border-emerald-200/50 dark:border-emerald-800/20",
                header: "bg-emerald-500 text-white shadow-emerald-200",
                iconBg: "bg-emerald-400",
                accent: "emerald",
                emptyIcon: CheckCircle2
            }
        }[type]

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                    "flex flex-col rounded-[2.5rem] border backdrop-blur-md overflow-hidden h-[calc(100vh-250px)] min-h-[550px] shadow-2xl transition-all duration-500",
                    styles.bg,
                    styles.border
                )}
            >
                <div className={cn(
                    "p-6 flex items-center justify-between sticky top-0 z-10",
                    styles.header
                )}>
                    <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-xl shadow-inner", styles.iconBg)}>
                            {type === 'overdue' && <AlertCircle className="w-4 h-4" />}
                            {type === 'today' && <Calendar className="w-4 h-4" />}
                            {type === 'upcoming' && <Clock className="w-4 h-4" />}
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-[0.2em]">
                            {title}
                        </h3>
                    </div>
                    <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-black backdrop-blur-md">
                        {students.length} Records
                    </div>
                </div>

                <div className="p-4 space-y-4 overflow-y-auto flex-1 scrollbar-hide">
                    {students.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                            <CheckCircle2 className="w-12 h-12 mb-4 text-slate-300" />
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">All caught up!</p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            {students.map((student, i) => (
                                <FeeCard
                                    key={student.id}
                                    student={student}
                                    type={type}
                                    index={i}
                                    onManageFees={(e) => handleManageFees(e, student)}
                                    onClick={() => handleCardClick(student)}
                                />
                            ))}
                        </AnimatePresence>
                    )}
                </div>
            </motion.div>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 h-full flex flex-col p-1"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group flex-shrink-0">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none animate-bounce-slow">
                            <IndianRupee className="w-6 h-6 text-white" />
                        </div>
                        Follow-ups Hub
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Track installments and manage student collections
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        Total {overdueStudents.length + todayStudents.length + upcomingStudents.length} Pending
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1 min-h-0">
                {renderColumn("Critical Overdue", overdueStudents, 'overdue', 0)}
                {renderColumn("Due Today", todayStudents, 'today', 1)}
                {renderColumn("Upcoming Next", upcomingStudents, 'upcoming', 2)}
            </div>

            <ManageFeesDialog
                open={manageFeesOpen}
                onOpenChange={setManageFeesOpen}
                student={selectedStudent ? {
                    id: selectedStudent.id,
                    name: selectedStudent.name,
                    totalFee: selectedStudent.totalFee,
                    payments: selectedStudent.payments,
                    nextPaymentDate: selectedStudent.nextPaymentDate
                } : undefined}
            />

            <StudentDetailsDialog
                open={detailsOpen}
                onOpenChange={setDetailsOpen}
                student={detailStudent}
            />
        </motion.div>
    )
}

function FeeCard({ student, type, index, onManageFees, onClick }: {
    student: FeeStudent,
    type: 'overdue' | 'today' | 'upcoming',
    index: number,
    onManageFees: (e: React.MouseEvent) => void,
    onClick: () => void
}) {
    const paidAmount = student.payments.reduce((sum, p) => sum + p.amount, 0)
    const pendingAmount = student.totalFee - paidAmount
    const progress = Math.min(100, (paidAmount / student.totalFee) * 100)

    const colors = {
        overdue: "from-red-500 to-rose-600",
        today: "from-blue-500 to-indigo-600",
        upcoming: "from-emerald-500 to-teal-600"
    }[type]

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.02 }}
            onClick={onClick}
            className="group relative bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-3xl p-5 border border-white/40 dark:border-slate-700/40 shadow-xl hover:shadow-2xl transition-all cursor-pointer overflow-hidden"
        >
            <div className={cn("absolute top-0 left-0 w-1 h-full bg-gradient-to-b opacity-80", colors)} />

            <div className="flex justify-between items-start mb-4">
                <div className="flex-1 min-w-0 pr-2">
                    <h3 className="font-black text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors tracking-tight">
                        {student.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="bg-slate-50 dark:bg-slate-900/50 text-[10px] uppercase font-black tracking-widest border-slate-200 dark:border-slate-800">
                            {student.courseName}
                        </Badge>
                    </div>
                </div>
                <div className="text-right flex-shrink-0">
                    <div className="text-xs font-black text-slate-900 dark:text-white">₹{pendingAmount.toLocaleString()}</div>
                    <div className="text-[8px] font-black uppercase tracking-widest text-slate-400">Pending</div>
                </div>
            </div>

            <div className="space-y-4">
                {/* Progress Bar */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                        <span>Fee Progress</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className={cn("h-full bg-gradient-to-r", colors)}
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                            <a
                                href={`tel:${student.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:shadow-lg transition-all"
                            >
                                <Phone className="w-3.5 h-3.5" />
                            </a>
                            <a
                                href={`https://wa.me/${student.phone}`}
                                onClick={(e) => e.stopPropagation()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:shadow-lg transition-all"
                            >
                                <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                        </div>
                    </div>

                    <button
                        onClick={onManageFees}
                        className={cn(
                            "px-4 py-2 rounded-xl text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg transition-all hover:scale-105 active:scale-95 bg-gradient-to-r",
                            colors
                        )}
                    >
                        <IndianRupee className="w-3.5 h-3.5" />
                        Manage
                    </button>
                </div>
            </div>

            <div className="absolute bottom-2 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-4 h-4 text-slate-300" />
            </div>
        </motion.div>
    )
}
