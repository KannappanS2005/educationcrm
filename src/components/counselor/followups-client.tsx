"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, AlertCircle, Phone, Mail, FileText, CheckCircle2, Clock, Zap, TrendingUp, Sparkles } from "lucide-react"
import { LeadActionDialog } from "./lead-action-dialog"
import { EmptyState } from "./followups-empty-state"
import { LeadDetailsDialog } from "@/components/leads/lead-details-dialog"
import { ConvertDialog } from "@/components/leads/convert-dialog"
import { Lead } from "@prisma/client"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

// Extended Lead Type to match what we fetch in page.tsx
interface ExtendedLead extends Lead {
    interestedCourse: { name: string; code: string; fees: number } | null
    counselor: { name: string } | null
    activities: { id: string; type: string; content: string; timestamp: Date }[]
}

interface FollowupsClientProps {
    todayLeads: ExtendedLead[]
    overdueLeads: ExtendedLead[]
    upcomingLeads: ExtendedLead[]
}

export function FollowupsClient({ todayLeads, overdueLeads, upcomingLeads = [] }: FollowupsClientProps) {
    const [activeTab, setActiveTab] = useState("new")
    const [actionDialogOpen, setActionDialogOpen] = useState(false)
    const [selectedLead, setSelectedLead] = useState<ExtendedLead | null>(null)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [selectedDetailLead, setSelectedDetailLead] = useState<ExtendedLead | null>(null)
    const [convertDialogOpen, setConvertDialogOpen] = useState(false)
    const [leadForConversion, setLeadForConversion] = useState<ExtendedLead | null>(null)

    const handleAction = (e: React.MouseEvent, lead: ExtendedLead) => {
        e.stopPropagation()
        setSelectedLead(lead)
        setActionDialogOpen(true)
    }

    const handleConvert = (lead: ExtendedLead) => {
        setLeadForConversion(lead)
        setConvertDialogOpen(true)
    }

    const handleCardClick = (lead: ExtendedLead) => {
        setSelectedDetailLead(lead)
        setDetailsOpen(true)
    }

    // Helper to filter leads by status from the pre-split props
    const getLeadsByStatus = (sourceList: ExtendedLead[], status: string) =>
        sourceList.filter(l => l.status === status)

    const renderScheduleGroup = (status: string) => {
        const overdue = getLeadsByStatus(overdueLeads, status)
        const today = getLeadsByStatus(todayLeads, status)
        const upcoming = getLeadsByStatus(upcomingLeads, status)
        const statusColor = getStatusColor(status)

        const combinedCount = overdue.length + today.length + upcoming.length

        if (combinedCount === 0) {
            return <EmptyState message={`No ${status.toLowerCase()} leads scheduled.`} />
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-250px)] min-h-[500px]">
                {/* OVERDUE COLUMN */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col bg-rose-500/5 dark:bg-rose-500/10 rounded-[2rem] border border-rose-200/50 dark:border-rose-800/20 overflow-hidden backdrop-blur-sm shadow-xl"
                >
                    <div className="p-6 border-b border-rose-200/30 bg-rose-50/50 dark:bg-rose-900/20 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                        <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-4 h-4" />
                            Overdue
                        </h3>
                        <div className="px-3 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black shadow-lg shadow-rose-200 dark:shadow-none">{overdue.length}</div>
                    </div>
                    <div className="p-4 space-y-4 overflow-y-auto flex-1 scrollbar-hide">
                        {overdue.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                                <CheckCircle2 className="w-10 h-10 text-rose-300 mb-3" />
                                <p className="text-xs text-rose-400 font-black uppercase tracking-widest">No overdue tasks</p>
                            </div>
                        ) : (
                            overdue.map((lead, i) => (
                                <motion.div
                                    key={lead.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <LeadCard
                                        lead={lead}
                                        statusColor={statusColor}
                                        onAction={(e) => handleAction(e, lead)}
                                        onConvert={() => handleConvert(lead)}
                                        onClick={() => handleCardClick(lead)}
                                        type="overdue"
                                    />
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* TODAY COLUMN */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col bg-indigo-500/5 dark:bg-indigo-500/10 rounded-[2rem] border border-indigo-200/50 dark:border-indigo-800/20 overflow-hidden backdrop-blur-sm shadow-xl"
                >
                    <div className="p-6 border-b border-indigo-200/30 bg-indigo-50/50 dark:bg-indigo-900/20 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                        <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                            <Calendar className="w-4 h-4" />
                            Today
                        </h3>
                        <div className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-black shadow-lg shadow-indigo-200 dark:shadow-none">{today.length}</div>
                    </div>
                    <div className="p-4 space-y-4 overflow-y-auto flex-1 scrollbar-hide">
                        {today.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                                <Sparkles className="w-10 h-10 text-indigo-300 mb-3" />
                                <p className="text-xs text-indigo-400 font-black uppercase tracking-widest">All caught up</p>
                            </div>
                        ) : (
                            today.map((lead, i) => (
                                <motion.div
                                    key={lead.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <LeadCard
                                        lead={lead}
                                        statusColor={statusColor}
                                        onAction={(e) => handleAction(e, lead)}
                                        onConvert={() => handleConvert(lead)}
                                        onClick={() => handleCardClick(lead)}
                                        type="today"
                                    />
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>

                {/* UPCOMING COLUMN */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col bg-emerald-500/5 dark:bg-emerald-500/10 rounded-[2rem] border border-emerald-200/50 dark:border-emerald-800/20 overflow-hidden backdrop-blur-sm shadow-xl"
                >
                    <div className="p-6 border-b border-emerald-200/30 bg-emerald-50/50 dark:bg-emerald-900/20 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                        <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                            <Clock className="w-4 h-4" />
                            Upcoming
                        </h3>
                        <div className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-black shadow-lg shadow-emerald-200 dark:shadow-none">{upcoming.length}</div>
                    </div>
                    <div className="p-4 space-y-4 overflow-y-auto flex-1 scrollbar-hide">
                        {upcoming.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                                <Clock className="w-10 h-10 text-emerald-300 mb-3" />
                                <p className="text-xs text-emerald-400 font-black uppercase tracking-widest">Nothing upcoming</p>
                            </div>
                        ) : (
                            upcoming.map((lead, i) => (
                                <motion.div
                                    key={lead.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <LeadCard
                                        lead={lead}
                                        statusColor={statusColor}
                                        onAction={(e) => handleAction(e, lead)}
                                        onConvert={() => handleConvert(lead)}
                                        onClick={() => handleCardClick(lead)}
                                        type="upcoming"
                                    />
                                </motion.div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
        )
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "NEW": return "bg-blue-500/10 text-blue-600 border-blue-200/50"
            case "CONTACTED": return "bg-amber-500/10 text-amber-600 border-amber-200/50"
            case "DEMO": return "bg-purple-500/10 text-purple-600 border-purple-200/50"
            default: return "bg-slate-500/10 text-slate-600 border-slate-200/50"
        }
    }

    // Counts for Tabs
    const allLeadsCombined = [...overdueLeads, ...todayLeads, ...upcomingLeads];
    const newCount = getLeadsByStatus(allLeadsCombined, 'NEW').length
    const contactedCount = getLeadsByStatus(allLeadsCombined, 'CONTACTED').length

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1 h-full flex flex-col"
        >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
                            <Clock className="w-6 h-6 text-white" />
                        </div>
                        Follow-up Tasks
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Manage your daily interactions and catch up on pending leads
                    </p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex-1 flex flex-col">
                <TabsList className="w-fit bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 dark:border-slate-800/50 mb-8 self-center">
                    <TabsTrigger value="new" className="rounded-xl px-8 py-2.5 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all font-bold text-xs">
                        <div className="flex items-center gap-3">
                            NEW
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-lg text-[10px] font-black group-data-[state=active]:bg-white/20 group-data-[state=active]:text-white transition-colors">
                                {newCount}
                            </span>
                        </div>
                    </TabsTrigger>
                    <TabsTrigger value="contacted" className="rounded-xl px-8 py-2.5 data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all font-bold text-xs">
                        <div className="flex items-center gap-3">
                            CONTACTED
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-lg text-[10px] font-black transition-colors">
                                {contactedCount}
                            </span>
                        </div>
                    </TabsTrigger>
                </TabsList>

                <div className="flex-1 min-h-0">
                    <AnimatePresence mode="wait">
                        {activeTab === "new" && (
                            <TabsContent key="new" value="new" className="h-full mt-0 focus-visible:ring-0">
                                {renderScheduleGroup("NEW")}
                            </TabsContent>
                        )}

                        {activeTab === "contacted" && (
                            <TabsContent key="contacted" value="contacted" className="h-full mt-0 focus-visible:ring-0">
                                {renderScheduleGroup("CONTACTED")}
                            </TabsContent>
                        )}
                    </AnimatePresence>
                </div>
            </Tabs>

            <LeadActionDialog
                open={actionDialogOpen}
                onOpenChange={setActionDialogOpen}
                leadId={selectedLead?.id || null}
                leadName={selectedLead?.name || null}
                currentStatus={selectedLead?.status}
                onSaved={() => window.location.reload()}
                onConvert={() => {
                    setActionDialogOpen(false)
                    if (selectedLead) handleConvert(selectedLead)
                }}
            />

            <LeadDetailsDialog
                open={detailsOpen}
                onOpenChange={setDetailsOpen}
                lead={selectedDetailLead ? {
                    ...selectedDetailLead,
                    // Map timestamps to createdAt for the dialog
                    activities: selectedDetailLead.activities.map(a => ({
                        ...a,
                        createdAt: a.timestamp
                    }))
                } : null}
            />

            <ConvertDialog
                lead={leadForConversion}
                open={convertDialogOpen}
                onOpenChange={setConvertDialogOpen}
            />
        </motion.div>
    )
}

function LeadCard({ lead, statusColor, onAction, onConvert, onClick, type }: {
    lead: ExtendedLead,
    statusColor: string,
    onAction: (e: React.MouseEvent) => void,
    onConvert: () => void,
    onClick: () => void,
    type: 'today' | 'overdue' | 'upcoming'
}) {
    const getTypeStyles = () => {
        switch (type) {
            case 'overdue': return {
                bg: 'bg-white/60 dark:bg-slate-900/60',
                border: 'border-rose-200/50 dark:border-rose-800/50 hover:border-rose-400 dark:hover:border-rose-600',
                iconBg: 'bg-rose-500',
                btn: 'bg-rose-600 hover:bg-rose-700',
                glow: 'group-hover:shadow-rose-100 dark:group-hover:shadow-rose-900/10'
            }
            case 'today': return {
                bg: 'bg-white/60 dark:bg-slate-900/60',
                border: 'border-indigo-200/50 dark:border-indigo-800/50 hover:border-indigo-400 dark:hover:border-indigo-600',
                iconBg: 'bg-indigo-500',
                btn: 'bg-indigo-600 hover:bg-indigo-700',
                glow: 'group-hover:shadow-indigo-100 dark:group-hover:shadow-indigo-900/10'
            }
            case 'upcoming': return {
                bg: 'bg-white/60 dark:bg-slate-900/60',
                border: 'border-emerald-200/50 dark:border-emerald-800/50 hover:border-emerald-400 dark:hover:border-emerald-600',
                iconBg: 'bg-emerald-500',
                btn: 'bg-emerald-600 hover:bg-emerald-700',
                glow: 'group-hover:shadow-emerald-100 dark:group-hover:shadow-emerald-900/10'
            }
        }
    }

    const styles = getTypeStyles()

    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={cn(
                "group relative overflow-hidden rounded-2xl border p-5 cursor-pointer backdrop-blur-xl transition-all duration-300 shadow-lg",
                styles.bg,
                styles.border,
                styles.glow
            )}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-xl", styles.iconBg)}>
                        {lead.name[0].toUpperCase()}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-white truncate max-w-[140px] leading-tight">
                            {lead.name}
                        </h4>
                        <div className={cn("inline-flex h-1 w-8 rounded-full mt-1.5", styles.iconBg)} />
                    </div>
                </div>
                <Badge variant="outline" className={cn("text-[10px] font-black uppercase tracking-widest px-2 py-0.5 border backdrop-blur-md", statusColor)}>
                    {lead.status}
                </Badge>
            </div>

            <div className="space-y-3 mb-5">
                <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                    <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <Phone className="w-3.5 h-3.5" />
                    </div>
                    {lead.phone}
                </div>
                {lead.email && (
                    <div className="flex items-center gap-3 text-[10px] font-medium text-slate-400">
                        <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                            <Mail className="w-3.5 h-3.5" />
                        </div>
                        {lead.email}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                <button
                    onClick={onAction}
                    className={cn(
                        "flex-1 py-2.5 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg",
                        styles.btn
                    )}
                >
                    <FileText className="w-3.5 h-3.5" />
                    Log
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onConvert(); }}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95"
                >
                    Convert
                </button>
            </div>
        </motion.div>
    )
}
