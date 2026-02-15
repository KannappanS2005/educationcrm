"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Calendar as CalendarIcon, Clock, Users, ChevronLeft, ChevronRight, UserPlus, GraduationCap, X, AlertCircle, DollarSign, FileText } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface CalendarItem {
    id: string
    date: Date
    type: 'enrollment' | 'new-lead' | 'demo' | 'lost' | 'follow-up' | 'payment' | 'test' | 'batch' | 'batch-session'
    title: string
    subtitle: string
    details: string
    meta?: any
}

interface CalendarClientProps {
    data: CalendarItem[]
}

export function CalendarClient({ data }: CalendarClientProps) {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState<Date | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
    const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ]

    const navigateMonth = (direction: number) => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1))
    }

    const isSameDay = (date1: Date, date2: Date) => {
        return date1.getDate() === date2.getDate() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getFullYear() === date2.getFullYear()
    }

    const getDayItems = (date: Date) => {
        return data.filter(item => isSameDay(new Date(item.date), date))
    }

    const handleDayClick = (date: Date) => {
        setSelectedDate(date)
        setIsDialogOpen(true)
    }

    // Get items for the currently selected date (for the dialog)
    const selectedDayItems = selectedDate ? getDayItems(selectedDate) : []
    const s_enrollments = selectedDayItems.filter(i => i.type === 'enrollment')
    const s_demos = selectedDayItems.filter(i => i.type === 'demo')
    const s_followups = selectedDayItems.filter(i => i.type === 'follow-up')
    const s_new = selectedDayItems.filter(i => i.type === 'new-lead')
    const s_batchSessions = selectedDayItems.filter(i => i.type === 'batch-session')
    const s_lost = selectedDayItems.filter(i => i.type === 'lost')
    const s_tests = selectedDayItems.filter(i => i.type === 'test')
    const s_batches = selectedDayItems.filter(i => i.type === 'batch')
    const s_payments = selectedDayItems.filter(i => i.type === 'payment')

    // Calculated Stats for Selected Day
    const totalCollection = s_payments.reduce((acc, curr) => {
        // Parse amount from title "₹5000 Received"
        const amount = parseInt(curr.title.replace(/[^0-9]/g, '')) || 0
        return acc + amount
    }, 0)

    const fullyPaidCount = s_payments.filter(p => p.meta?.isFullyPaid).length
    const feeFollowUpsCount = s_followups.filter(f => f.subtitle === 'Fee Follow-up').length
    const generalFollowUpsCount = s_followups.filter(f => f.subtitle !== 'Fee Follow-up').length
    const newLeadsCount = s_new.length
    const demosCount = s_demos.length
    const studentsCount = s_enrollments.length
    const lostLeadsCount = s_lost.length


    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 h-[calc(100vh-120px)] flex flex-col p-1"
        >
            {/* Header Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-white/20 dark:border-slate-800/50 shadow-2xl shrink-0 relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div className="flex items-center gap-6 relative z-10">
                    <div className="flex flex-col">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3 tracking-tighter">
                            <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
                                <CalendarIcon className="w-6 h-6 text-white" />
                            </div>
                            {monthNames[currentDate.getMonth()]}
                            <span className="text-slate-400 font-medium ml-1">{currentDate.getFullYear()}</span>
                        </h2>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
                        <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)} className="h-9 w-9 rounded-xl hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm transition-all active:scale-90">
                            <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)} className="h-9 w-9 rounded-xl hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm transition-all active:scale-90">
                            <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        </Button>
                    </div>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                    {/* Legend */}
                    <div className="hidden xl:flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-50 dark:bg-slate-850 px-5 py-2.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-inner">
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>Joined</span>
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"></span>Demo</span>
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8_rgba(59,130,246,0.5)]"></span>New</span>
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"></span>F-UP</span>
                        <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></span>Batch</span>
                    </div>

                    <Button
                        variant="outline"
                        onClick={() => setCurrentDate(new Date())}
                        className="rounded-2xl border-slate-200 dark:border-slate-800 font-bold px-6 h-11 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95"
                    >
                        Today
                    </Button>
                </div>
            </div>

            {/* Calendar Grid Container */}
            <Card className="flex-1 flex flex-col overflow-hidden border-0 shadow-2xl glass rounded-[2.5rem] bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-white/20 dark:border-slate-800/50">
                {/* Weekday Headers */}
                <div className="grid grid-cols-7 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/50 shrink-0">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="py-5 text-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Days Grid - Flex Grow to fill space */}
                <div className="grid grid-cols-7 grid-rows-5 flex-1 bg-slate-100/30 dark:bg-slate-950/30 gap-px overflow-hidden backdrop-blur-sm">
                    {(() => {
                        const totalDays = daysInMonth(currentDate)
                        const startDay = firstDayOfMonth(currentDate)
                        const days = []

                        // Empty cells
                        for (let i = 0; i < startDay; i++) {
                            days.push(<div key={`empty-${i}`} className="bg-white/40 dark:bg-slate-900/20"></div>)
                        }

                        // Days
                        for (let day = 1; day <= totalDays; day++) {
                            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
                            const dayItems = getDayItems(date)
                            const isToday = isSameDay(date, new Date())

                            const sortedItems = [...dayItems].sort((a, b) => {
                                const priority = { 'test': 7, 'batch': 6, 'batch-session': 5.5, 'enrollment': 5, 'demo': 4, 'new-lead': 3, 'payment': 2, 'follow-up': 1, 'lost': 0 }
                                return priority[b.type] - priority[a.type]
                            })

                            const visibleItems = sortedItems.slice(0, 3)
                            const hiddenCount = sortedItems.length - 3

                            days.push(
                                <motion.div
                                    key={day}
                                    whileHover={{ zIndex: 10 }}
                                    onClick={() => handleDayClick(date)}
                                    className={`bg-white/90 dark:bg-slate-900/40 p-3 transition-all cursor-pointer flex flex-col gap-1.5 relative group overflow-hidden border border-transparent
                                        ${isToday ? 'bg-indigo-50/40 dark:bg-indigo-900/20' : 'hover:bg-white dark:hover:bg-slate-800/60'}
                                    `}
                                >
                                    <div className="flex justify-between items-start mb-1 shrink-0 relative z-10">
                                        <span className={`text-xs font-black rounded-xl w-8 h-8 flex items-center justify-center transition-all duration-300
                                            ${isToday ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 dark:shadow-none scale-110' : 'text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950'}
                                        `}>
                                            {day}
                                        </span>
                                        {dayItems.length > 0 && (
                                            <div className="flex gap-1">
                                                <Badge variant="secondary" className="bg-slate-100/80 dark:bg-slate-800 text-[9px] px-1.5 h-4 font-black border-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {dayItems.length}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>

                                    {/* Event Pills */}
                                    <div className="flex flex-col gap-1.5 w-full relative z-10">
                                        {visibleItems.map((item, idx) => {
                                            let colors = "bg-slate-100/80 text-slate-700 dark:bg-slate-800/80 dark:text-slate-300 shadow-sm"
                                            if (item.type === 'enrollment') colors = "bg-emerald-50/80 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 shadow-sm shadow-emerald-100/20"
                                            if (item.type === 'demo') colors = "bg-purple-50/80 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 shadow-sm shadow-purple-100/20"
                                            if (item.type === 'new-lead') colors = "bg-blue-50/80 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm shadow-blue-100/20"
                                            if (item.type === 'follow-up') colors = "bg-orange-50/80 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 shadow-sm shadow-orange-100/20"
                                            if (item.type === 'batch') colors = "bg-indigo-50/80 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 shadow-sm shadow-indigo-100/20"

                                            return (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, x: -5 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className={`text-[9.5px] px-2.5 py-1.5 rounded-xl border-l-[3px] border-transparent font-bold truncate flex items-center gap-2 group-hover:translate-x-1 transition-transform ${colors} border-l-current`}
                                                >
                                                    {item.title}
                                                </motion.div>
                                            )
                                        })}

                                        {hiddenCount > 0 && (
                                            <div className="text-[9px] font-black text-slate-400 px-2 py-0.5 uppercase tracking-tighter">
                                                + {hiddenCount} more
                                            </div>
                                        )}
                                    </div>

                                    {/* Background Accent */}
                                    <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-indigo-500/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                </motion.div>
                            )
                        }
                        return days
                    })()}
                </div>
            </Card>

            {/* Detail Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-950">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <span className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><CalendarIcon className="w-5 h-5" /></span>
                            {selectedDate?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </DialogTitle>
                        <DialogDescription>
                            Detailed breakdown of activities and scheduled tasks.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mt-4">
                        {selectedDayItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <Clock className="w-10 h-10 text-gray-300 mb-2" />
                                <p className="text-gray-500 font-medium">No activities recorded for this day.</p>
                                <p className="text-sm text-gray-400">Enjoy your free time!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Daily Summary Stats (Visible if there are payments or fee follow-ups) */}
                                {
                                    (s_payments.length > 0 || feeFollowUpsCount > 0) && (
                                        <div className="md:col-span-2 grid grid-cols-3 gap-4 mb-2">
                                            <Card className="p-3 bg-emerald-50 border-emerald-100 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs text-emerald-600 uppercase font-bold tracking-wider mb-1">Total Collection</p>
                                                <p className="text-lg font-bold text-emerald-900">₹{totalCollection.toLocaleString()}</p>
                                            </Card>
                                            <Card className="p-3 bg-blue-50 border-blue-100 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs text-blue-600 uppercase font-bold tracking-wider mb-1">Fully Paid</p>
                                                <p className="text-lg font-bold text-blue-900">{fullyPaidCount}</p>
                                            </Card>
                                            <Card className="p-3 bg-amber-50 border-amber-100 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs text-amber-600 uppercase font-bold tracking-wider mb-1">Follow-ups</p>
                                                <p className="text-lg font-bold text-amber-900">{feeFollowUpsCount}</p>
                                            </Card>
                                        </div>
                                    )
                                }

                                {/* Counselor Daily Summary Stats */}
                                {
                                    (newLeadsCount > 0 || generalFollowUpsCount > 0 || demosCount > 0 || studentsCount > 0 || lostLeadsCount > 0) && (
                                        <div className="md:col-span-full grid grid-cols-2 md:grid-cols-5 gap-4 mb-2">
                                            {/* Show Counselor Stats */}
                                            {newLeadsCount > 0 && (
                                                <Card className="p-3 bg-blue-50 border-blue-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-blue-600 uppercase font-bold tracking-wider mb-1">New Leads</p>
                                                    <p className="text-lg font-bold text-blue-900">{newLeadsCount}</p>
                                                </Card>
                                            )}
                                            {generalFollowUpsCount > 0 && (
                                                <Card className="p-3 bg-amber-50 border-amber-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-amber-600 uppercase font-bold tracking-wider mb-1">Follow-ups</p>
                                                    <p className="text-lg font-bold text-amber-900">{generalFollowUpsCount}</p>
                                                </Card>
                                            )}
                                            {demosCount > 0 && (
                                                <Card className="p-3 bg-purple-50 border-purple-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-purple-600 uppercase font-bold tracking-wider mb-1">Demos</p>
                                                    <p className="text-lg font-bold text-purple-900">{demosCount}</p>
                                                </Card>
                                            )}
                                            {studentsCount > 0 && (
                                                <Card className="p-3 bg-green-50 border-green-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-green-600 uppercase font-bold tracking-wider mb-1">Students</p>
                                                    <p className="text-lg font-bold text-green-900">{studentsCount}</p>
                                                </Card>
                                            )}
                                            {lostLeadsCount > 0 && (
                                                <Card className="p-3 bg-red-50 border-red-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-red-600 uppercase font-bold tracking-wider mb-1">Lost</p>
                                                    <p className="text-lg font-bold text-red-900">{lostLeadsCount}</p>
                                                </Card>
                                            )}

                                            {/* Additional Faculty Specific Stats (merged into flow if present) */}
                                            {s_tests.length > 0 && (
                                                <Card className="p-3 bg-pink-50 border-pink-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-pink-600 uppercase font-bold tracking-wider mb-1">Tests</p>
                                                    <p className="text-lg font-bold text-pink-900">{s_tests.length}</p>
                                                </Card>
                                            )}
                                            {s_batches.length > 0 && (
                                                <Card className="p-3 bg-indigo-50 border-indigo-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-indigo-600 uppercase font-bold tracking-wider mb-1">Classes</p>
                                                    <p className="text-lg font-bold text-indigo-900">{s_batches.length}</p>
                                                </Card>
                                            )}
                                        </div>
                                    )
                                }

                                {/* Faculty Only Stats Row (if only Tests/Batches and no Counselor stats) */}
                                {
                                    (newLeadsCount === 0 && generalFollowUpsCount === 0 && demosCount === 0 && studentsCount === 0 && lostLeadsCount === 0) &&
                                    (s_tests.length > 0 || s_batches.length > 0) && (
                                        <div className="md:col-span-full grid grid-cols-2 gap-4 mb-2">
                                            {s_tests.length > 0 && (
                                                <Card className="p-3 bg-pink-50 border-pink-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-pink-600 uppercase font-bold tracking-wider mb-1">Tests</p>
                                                    <p className="text-lg font-bold text-pink-900">{s_tests.length}</p>
                                                </Card>
                                            )}
                                            {s_batches.length > 0 && (
                                                <Card className="p-3 bg-indigo-50 border-indigo-100 flex flex-col items-center justify-center text-center">
                                                    <p className="text-xs text-indigo-600 uppercase font-bold tracking-wider mb-1">Batch Classes</p>
                                                    <p className="text-lg font-bold text-indigo-900">{s_batches.length}</p>
                                                </Card>
                                            )}
                                        </div>
                                    )
                                }

                                {/* Tests Column */}
                                {s_tests.length > 0 && (
                                    <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 col-span-full">
                                        <h4 className="flex items-center gap-2 font-bold text-pink-800 mb-3 text-sm uppercase tracking-wider">
                                            <FileText className="w-4 h-4" /> Tests & Exams ({s_tests.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {s_tests.map(i => (
                                                <div key={i.id} className="bg-white p-3 rounded-lg border border-pink-100 shadow-sm text-sm flex justify-between items-center">
                                                    <div>
                                                        <p className="font-semibold text-gray-900">{i.title}</p>
                                                        <p className="text-xs text-pink-600 mt-0.5">{i.subtitle}</p>
                                                    </div>
                                                    <Badge variant="outline" className="border-pink-200 text-pink-700 bg-pink-50">{i.details}</Badge>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Batches Column */}
                                {s_batches.length > 0 && (
                                    <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100 col-span-full">
                                        <h4 className="flex items-center gap-2 font-bold text-indigo-800 mb-3 text-sm uppercase tracking-wider">
                                            <Users className="w-4 h-4" /> New Batches ({s_batches.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {s_batches.map(i => (
                                                <div key={i.id} className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm text-sm">
                                                    <div className="flex justify-between">
                                                        <p className="font-semibold text-gray-900">{i.title}</p>
                                                    </div>
                                                    <p className="text-xs text-indigo-600 mt-0.5">{i.subtitle}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Batch Sessions Column */}
                                {s_batchSessions.length > 0 && (
                                    <div className="bg-cyan-50 rounded-xl p-4 border border-cyan-100 col-span-full">
                                        <h4 className="flex items-center gap-2 font-bold text-cyan-800 mb-3 text-sm uppercase tracking-wider">
                                            <CalendarIcon className="w-4 h-4" /> Meetings Conducted ({s_batchSessions.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {s_batchSessions.map(i => (
                                                <div key={i.id} className="bg-white p-3 rounded-lg border border-cyan-100 shadow-sm text-sm">
                                                    <div className="flex justify-between">
                                                        <p className="font-semibold text-gray-900">{i.subtitle}</p>
                                                        <span className="text-[10px] text-gray-400">{new Date(i.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <p className="text-xs text-cyan-600 mt-0.5">{i.title}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Demos Column */}
                                {s_demos.length > 0 && (
                                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                                        <h4 className="flex items-center gap-2 font-bold text-purple-800 mb-3 text-sm uppercase tracking-wider">
                                            <Users className="w-4 h-4" /> Demos ({s_demos.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {(() => {
                                                const groupedDemos = s_demos.reduce((acc, curr) => {
                                                    const key = curr.subtitle
                                                    acc[key] = (acc[key] || 0) + 1
                                                    return acc
                                                }, {} as Record<string, number>)

                                                return Object.entries(groupedDemos).map(([faculty, count], idx) => (
                                                    <div key={idx} className="bg-white p-2.5 rounded-lg border border-purple-100 shadow-sm text-sm">
                                                        <div className="flex justify-between items-center">
                                                            <p className="font-semibold text-gray-900">{faculty}</p>
                                                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                                                                {count}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-xs text-purple-600 mt-0.5">Assigned Demos</p>
                                                    </div>
                                                ))
                                            })()}
                                        </div>
                                    </div>
                                )}

                                {/* Follow-ups Column */}
                                {s_followups.length > 0 && (
                                    <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                                        <h4 className="flex items-center gap-2 font-bold text-amber-800 mb-3 text-sm uppercase tracking-wider">
                                            <Clock className="w-4 h-4" /> Follow-ups ({s_followups.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {s_followups.map(i => (
                                                <div key={i.id} className="bg-white p-2.5 rounded-lg border border-amber-100 shadow-sm text-sm">
                                                    <p className="font-semibold text-gray-900">{i.title}</p>
                                                    <div className="flex justify-between items-center mt-1">
                                                        <Badge variant="outline" className="text-[10px] px-1.5 h-5 bg-amber-50 border-amber-200 text-amber-700">
                                                            {i.subtitle}
                                                        </Badge>
                                                        <span className="text-[10px] text-gray-400 font-mono">
                                                            {new Date(i.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}



                                {/* Enrollments */}
                                {s_enrollments.length > 0 && (
                                    <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                                        <h4 className="flex items-center gap-2 font-bold text-green-800 mb-3 text-sm uppercase tracking-wider">
                                            <GraduationCap className="w-4 h-4" /> Students Joined ({s_enrollments.length})
                                        </h4>
                                        <div className="space-y-2">
                                            {s_enrollments.map(i => (
                                                <div key={i.id} className="bg-white p-2.5 rounded-lg border border-green-100 shadow-sm text-sm">
                                                    <p className="font-semibold text-gray-900">{i.title}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}


                            </div>
                        )}

                        {/* Payments Row */}
                        {selectedDayItems.filter(i => i.type === 'payment').length > 0 && (
                            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100 mt-4">
                                <h4 className="flex items-center gap-2 font-bold text-emerald-800 mb-3 text-sm uppercase tracking-wider">
                                    <DollarSign className="w-4 h-4" /> Payments Received
                                </h4>
                                <div className="space-y-2">
                                    {selectedDayItems.filter(i => i.type === 'payment').map(i => (
                                        <div key={i.id} className="bg-white p-2.5 rounded-lg border border-emerald-100 shadow-sm text-sm">
                                            <p className="font-semibold text-gray-900">{i.title}</p>
                                            <p className="text-xs text-emerald-600 mt-0.5">{i.subtitle} • {i.details}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>


                </DialogContent>
            </Dialog>
        </motion.div>
    )
}
