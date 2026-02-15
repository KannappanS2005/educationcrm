"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, CheckCircle, XCircle, Clock, Save, Loader2, CheckSquare, Trash2, Users, BookOpen } from "lucide-react"
import { toast } from "sonner"
import { getBatchAttendance, upsertAttendance, deleteBatchAttendance, deleteAttendanceRecord, getBatchAttendanceHistory } from "@/actions/attendance"
import { updateBatchStatus } from "@/actions/batch"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

interface Student {
    id: string
    lead: {
        name: string
    }
}

interface Batch {
    id: string
    name: string
    type: 'REGULAR' | 'DEMO'
    courseId: string
    course: {
        name: string
        code: string
    }
    students: Student[]
    leads?: {
        id: string
        name: string
        status: string
    }[]
}

interface AttendanceClientProps {
    batches: Batch[]
}

type Status = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.05 }
    }
}

const item = {
    hidden: { opacity: 0, x: -10 },
    show: { opacity: 1, x: 0 }
}

export function AttendanceClient({ batches }: AttendanceClientProps) {
    const router = useRouter()
    const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || "")
    const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0])
    const [attendance, setAttendance] = useState<Record<string, Status>>({})
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(false)
    const [history, setHistory] = useState<any[]>([])
    const [showHistory, setShowHistory] = useState(false)

    const selectedBatch = batches.find(b => b.id === selectedBatchId)

    useEffect(() => {
        if (selectedBatchId && date) {
            fetchAttendance()
        } else {
            if (selectedBatch) {
                setAttendance({})
            }
        }
        if (selectedBatchId) {
            fetchHistory()
        }
    }, [selectedBatchId, date])

    const fetchHistory = async () => {
        const data = await getBatchAttendanceHistory(selectedBatchId)
        setHistory(data)
    }

    const fetchAttendance = async () => {
        setFetching(true)
        try {
            const data = await getBatchAttendance(selectedBatchId, new Date(date))
            const newAttendance: Record<string, Status> = {}
            if (data && data.length > 0) {
                data.forEach((record: any) => {
                    const id = record.studentId || record.leadId
                    if (id) {
                        newAttendance[id] = record.status
                    }
                })
                setAttendance(newAttendance)
            } else {
                setAttendance({})
            }
        } catch (error) {
            toast.error("Failed to fetch attendance")
        } finally {
            setFetching(false)
        }
    }

    const handleMark = (id: string, status: Status) => {
        setAttendance(prev => ({
            ...prev,
            [id]: status
        }))
    }

    const unmark = async (id: string) => {
        if (!selectedBatch) return

        const isStudent = selectedBatch.students.some(s => s.id === id)
        const isLead = selectedBatch.leads?.some(l => l.id === id)

        if (!isStudent && !isLead) return

        setLoading(true)
        try {
            const result = await deleteAttendanceRecord({
                batchId: selectedBatchId,
                date: new Date(date),
                studentId: isStudent ? id : undefined,
                leadId: isLead ? id : undefined
            })

            if (result.success) {
                setAttendance(prev => {
                    const updated = { ...prev }
                    delete updated[id]
                    return updated
                })
                toast.success("Mark removed")
            } else {
                toast.error("Failed to remove mark")
            }
        } catch (error) {
            toast.error("Failed to remove mark")
        } finally {
            setLoading(false)
        }
    }

    const markAll = (status: Status) => {
        if (!selectedBatch) return
        const newAttendance = { ...attendance }

        selectedBatch.students.forEach(s => {
            newAttendance[s.id] = status
        })

        if (selectedBatch.leads) {
            selectedBatch.leads.forEach(l => {
                newAttendance[l.id] = status
            })
        }

        setAttendance(newAttendance)
    }

    const handleSave = async () => {
        if (!selectedBatch) return

        setLoading(true)
        try {
            const records = Object.entries(attendance).map(([id, status]) => {
                const isStudent = selectedBatch.students.some(s => s.id === id)
                const isLead = selectedBatch.leads?.some(l => l.id === id)

                if (isStudent) return { studentId: id, status }
                if (isLead) return { leadId: id, status }
                return null
            }).filter(Boolean) as any[]

            if (records.length === 0) {
                toast.info("No attendance marked to save.")
                setLoading(false)
                return
            }

            const result = await upsertAttendance({
                batchId: selectedBatchId,
                courseId: selectedBatch.courseId,
                date: new Date(date),
                records
            })

            if (result.success) {
                toast.success("Attendance saved successfully!")
                fetchHistory()
            } else {
                toast.error(result.error || "Failed to save attendance")
            }

        } catch (error) {
            toast.error("An error occurred while saving")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (targetDate?: Date) => {
        if (!selectedBatch) return

        const dateToDelete = targetDate || new Date(date)
        const dateStr = dateToDelete.toLocaleDateString()

        if (!confirm(`Delete all attendance and session records for ${dateStr}?`)) return

        setLoading(true)
        try {
            const result = await deleteBatchAttendance(selectedBatch.id, dateToDelete)
            if (result.success) {
                toast.success(`Attendance for ${dateStr} deleted`)
                if (!targetDate) setAttendance({})
                fetchHistory()
            } else {
                toast.error(result.error || "Failed to delete")
            }
        } catch (error) {
            toast.error("Failed to delete")
        } finally {
            setLoading(false)
        }
    }

    const handleEndBatch = async () => {
        if (!selectedBatch) return
        if (!confirm(`Are you sure you want to END this batch (${selectedBatch.name})? it will be removed from your attendance list.`)) return

        setLoading(true)
        try {
            const result = await updateBatchStatus(selectedBatch.id, 'ARCHIVED')
            if (result.success) {
                toast.success("Batch ended and removed from attendance")
                router.refresh()
            } else {
                toast.error(result.error || "Failed to end batch")
            }
        } catch (error) {
            toast.error("Failed to end batch")
        } finally {
            setLoading(false)
        }
    }

    const attendees = [
        ...selectedBatch?.students.map(s => ({ id: s.id, name: s.lead?.name || "Unknown", type: 'Student' })) || [],
        ...selectedBatch?.leads?.map(l => ({ id: l.id, name: l.name, type: 'Lead' })) || []
    ].sort((a, b) => a.name.localeCompare(b.name))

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
                            <CheckCircle className="w-6 h-6 text-white" />
                        </div>
                        Attendance
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Track and manage daily student participation
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 relative z-10 w-full md:w-auto">
                    <Button
                        variant="ghost"
                        onClick={() => setShowHistory(!showHistory)}
                        className={cn(
                            "h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-xs transition-all",
                            showHistory
                                ? "bg-emerald-500/10 text-emerald-600 border border-emerald-200/50"
                                : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50/50"
                        )}
                    >
                        {showHistory ? 'Hide History' : 'View History'}
                    </Button>

                    <div className="relative group/date">
                        <div className="absolute inset-0 bg-emerald-500/20 blur-xl opacity-0 group-focus-within/date:opacity-100 transition-opacity rounded-2xl" />
                        <div className="relative flex items-center bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/20 dark:border-slate-700/50 rounded-2xl px-4 py-2.5 h-12 shadow-sm focus-within:border-emerald-500/50 transition-all">
                            <Calendar className="h-4 w-4 text-emerald-600 mr-2.5" />
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="bg-transparent border-none focus:ring-0 text-sm font-black text-slate-900 dark:text-white"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* History Section */}
            <AnimatePresence>
                {showHistory && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, y: -20 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -20 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl mb-8">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Recent Sessions for {selectedBatch?.name}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {history.map((h, i) => (
                                    <motion.div
                                        key={h.date.toISOString()}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="bg-white/60 dark:bg-slate-950/60 backdrop-blur-md p-5 rounded-[1.5rem] border border-white/20 dark:border-slate-800/50 shadow-sm flex flex-col justify-between group hover:shadow-lg hover:bg-white dark:hover:bg-slate-900 transition-all"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <p className="font-black text-slate-900 dark:text-white text-base">
                                                    {new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                </p>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(h.date).toLocaleDateString('en-IN', { weekday: 'short' })}</p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDelete(h.date)}
                                                className="h-8 w-8 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center gap-4 py-2 border-t border-slate-100 dark:border-slate-800/50 mt-2">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Present</span>
                                                <span className="text-xl font-black text-slate-900 dark:text-white">{h.present}</span>
                                            </div>
                                            <div className="flex flex-col border-l border-slate-100 dark:border-slate-800/50 pl-4">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">Absent</span>
                                                <span className="text-xl font-black text-slate-900 dark:text-white">{h.absent}</span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setDate(new Date(h.date).toISOString().split('T')[0])}
                                            className="w-full mt-4 text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50/50 hover:bg-emerald-100 rounded-xl h-9"
                                        >
                                            Edit Session
                                        </Button>
                                    </motion.div>
                                ))}
                                {history.length === 0 && (
                                    <div className="col-span-full py-12 text-center opacity-40">
                                        <p className="text-sm font-black uppercase tracking-widest text-slate-400 italic">No history found for this batch</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Batch Selector */}
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar px-1">
                {batches.map(batch => (
                    <motion.button
                        key={batch.id}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedBatchId(batch.id)}
                        className={cn(
                            "px-6 py-4 rounded-[1.5rem] whitespace-nowrap transition-all duration-500 font-bold border flex flex-col gap-1 shadow-md min-w-[160px]",
                            selectedBatchId === batch.id
                                ? 'bg-emerald-600 text-white border-transparent shadow-emerald-200 dark:shadow-none scale-105'
                                : 'bg-white/40 dark:bg-slate-900/40 backdrop-blur-md text-slate-600 dark:text-slate-400 border-white/20 dark:border-slate-800/50 hover:bg-white dark:hover:bg-slate-800'
                        )}
                    >
                        <div className="flex items-center gap-2 w-full">
                            <span className="text-sm font-black tracking-tight">{batch.name}</span>
                            {batch.type === 'DEMO' && (
                                <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 text-[8px] px-1.5 py-0.5 rounded-md font-black uppercase">Demo</span>
                            )}
                        </div>
                        <span className={cn(
                            "text-[10px] font-black uppercase tracking-widest",
                            selectedBatchId === batch.id ? 'text-white/70' : 'text-slate-400'
                        )}>
                            {batch.course.code}
                        </span>
                    </motion.button>
                ))}
                {batches.length === 0 && (
                    <div className="bg-white/20 dark:bg-slate-900/20 backdrop-blur-md rounded-[2rem] p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 w-full text-center">
                        <p className="text-slate-400 font-black uppercase tracking-widest italic opacity-50">No active batches assigned</p>
                    </div>
                )}
            </div>

            {/* Attendance Marking Section */}
            {selectedBatch ? (
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                    <div className="p-8 border-b border-white/10 dark:border-slate-800/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-4">
                                {selectedBatch.name}
                                <div className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-200/50 font-black text-[10px] uppercase tracking-widest">
                                    {attendees.length} Attendees
                                </div>
                            </h2>
                            <p className="text-slate-400 font-bold text-xs mt-1 uppercase tracking-widest">{selectedBatch.course.name} • {selectedBatch.course.code}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => markAll('PRESENT')}
                                className="h-10 px-5 rounded-xl font-black text-[10px] uppercase tracking-widest bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-200/50 hover:bg-emerald-100 transition-all"
                            >
                                <CheckSquare className="h-4 w-4 mr-2" /> Mark All Present
                            </Button>
                            <div className="w-[1px] h-6 bg-slate-200 dark:bg-slate-800 mx-1 hidden md:block" />
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleEndBatch}
                                disabled={loading || fetching}
                                className="h-10 px-5 rounded-xl font-black text-[10px] uppercase tracking-widest text-orange-600 border-orange-200/50 hover:bg-orange-50 transition-all"
                            >
                                <XCircle className="h-4 w-4 mr-2" /> End Batch
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete()}
                                disabled={loading || fetching}
                                className="h-10 px-5 rounded-xl font-black text-[10px] uppercase tracking-widest text-rose-600 border-rose-200/50 hover:bg-rose-50 transition-all"
                            >
                                <Trash2 className="h-4 w-4 mr-2" /> Clear All
                            </Button>
                        </div>
                    </div>

                    <div className="p-8">
                        {fetching ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="h-12 w-12 animate-spin text-emerald-600" />
                                <p className="mt-4 text-xs font-black text-slate-400 uppercase tracking-[0.2em] animate-pulse">Fetching Session Records</p>
                            </div>
                        ) : (
                            <motion.div
                                variants={container}
                                initial="hidden"
                                animate="show"
                                className="grid grid-cols-1 lg:grid-cols-2 gap-4"
                            >
                                {attendees.length > 0 ? (
                                    attendees.map(attendee => {
                                        const status = attendance[attendee.id]
                                        return (
                                            <motion.div
                                                variants={item}
                                                key={attendee.id}
                                                className="flex items-center justify-between p-5 bg-white/60 dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-white/20 dark:border-slate-700/50 hover:border-emerald-500/30 hover:shadow-lg transition-all group"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={cn(
                                                        "w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shadow-inner transition-transform group-hover:scale-110",
                                                        attendee.type === 'Student'
                                                            ? 'bg-indigo-500/10 text-indigo-600'
                                                            : 'bg-orange-500/10 text-orange-600'
                                                    )}>
                                                        {attendee.name[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{attendee.name}</div>
                                                        <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{attendee.type}</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <div className="flex p-1.5 bg-slate-100/50 dark:bg-slate-900/50 rounded-2xl border border-white/20 dark:border-slate-800/50 glass-sm">
                                                        <button
                                                            onClick={() => handleMark(attendee.id, 'PRESENT')}
                                                            className={cn(
                                                                "p-2.5 rounded-xl transition-all duration-300 transform active:scale-90",
                                                                status === 'PRESENT'
                                                                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 dark:shadow-none'
                                                                    : 'text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                                                            )}
                                                            title="Mark Present"
                                                        >
                                                            <CheckCircle className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleMark(attendee.id, 'ABSENT')}
                                                            className={cn(
                                                                "p-2.5 rounded-xl transition-all duration-300 transform active:scale-90",
                                                                status === 'ABSENT'
                                                                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-200 dark:shadow-none'
                                                                    : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30'
                                                            )}
                                                            title="Mark Absent"
                                                        >
                                                            <XCircle className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleMark(attendee.id, 'LATE')}
                                                            className={cn(
                                                                "p-2.5 rounded-xl transition-all duration-300 transform active:scale-90",
                                                                status === 'LATE'
                                                                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-200 dark:shadow-none'
                                                                    : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30'
                                                            )}
                                                            title="Mark Late"
                                                        >
                                                            <Clock className="w-5 h-5" />
                                                        </button>
                                                    </div>

                                                    {status && (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => unmark(attendee.id)}
                                                            className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                                            title="Clear Mark"
                                                            disabled={loading}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )
                                    })
                                ) : (
                                    <div className="col-span-full py-20 text-center flex flex-col items-center justify-center opacity-40">
                                        <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-6">
                                            <Users className="h-12 w-12 text-slate-300" />
                                        </div>
                                        <p className="text-xl font-black text-slate-400 uppercase tracking-widest italic">Empty Batch Queue</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        <AnimatePresence>
                            {attendees.length > 0 && (
                                <motion.div
                                    initial={{ y: 50, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="mt-12 flex justify-end sticky bottom-4 z-30"
                                >
                                    <div className="absolute inset-0 bg-emerald-600/20 blur-2xl rounded-3xl" />
                                    <Button
                                        onClick={handleSave}
                                        disabled={loading || fetching}
                                        size="lg"
                                        className="relative bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black px-12 py-7 rounded-[2rem] shadow-2xl hover:scale-105 active:scale-95 transition-all group overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                        <span className="relative flex items-center gap-3">
                                            {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6" />}
                                            <span className="uppercase tracking-[0.2em] text-sm">Update Attendance</span>
                                        </span>
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-40 text-center border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[4rem] bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm"
                >
                    <div className="w-24 h-24 bg-white/80 dark:bg-slate-800/80 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-xl">
                        <BookOpen className="h-10 w-10 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-widest italic">Ready to start today's session?</p>
                    <p className="text-slate-400 font-bold mt-3 uppercase tracking-tighter text-sm">Select a batch from the list above to begin marking attendance</p>
                </motion.div>
            )}
        </motion.div>
    )
}
