"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, MoreHorizontal, Phone, Mail, FileText, ArrowUpRight, CheckCircle2, Clock, MonitorPlay, Zap, TrendingUp } from "lucide-react"
import { EditLeadDialog } from "@/components/leads/edit-lead-dialog"
import { LeadActionDialog } from "./lead-action-dialog"
import { AssignDemoDialog } from "@/components/leads/assign-demo-dialog"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

import { Lead } from "@/types"

type DemoLead = Lead & {
    demoBatch?: {
        id: string
        name: string
        startDate: Date | null
        status?: string
        faculty?: { name: string | null } | null
    } | null
}

interface DemosClientProps {
    initialLeads: DemoLead[]
    courses: { id: string; name: string }[]
    faculties: { id: string; name: string | null }[]
}

export function DemosClient({ initialLeads, courses, faculties }: DemosClientProps) {
    const [leads, setLeads] = useState<DemoLead[]>(initialLeads)
    const [searchQuery, setSearchQuery] = useState("")
    const [courseFilter, setCourseFilter] = useState("ALL")
    const [actionDialogOpen, setActionDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [assignDemoOpen, setAssignDemoOpen] = useState(false)


    const [selectedActionLead, setSelectedActionLead] = useState<{ id: string, name: string, status: string } | null>(null)
    const [selectedEditLead, setSelectedEditLead] = useState<Lead | null>(null)
    const [selectedScheduleLeadId, setSelectedScheduleLeadId] = useState<string | null>(null)
    const [selectedLeads, setSelectedLeads] = useState<string[]>([])

    const filteredLeads = leads.filter(
        (lead) => {
            const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.phone.includes(searchQuery) ||
                (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase()))

            const matchesCourse = courseFilter === "ALL" || lead.interestedCourse?.id === courseFilter

            return matchesSearch && matchesCourse
        }
    )

    const handleOpenAction = (lead: Lead) => {
        setSelectedActionLead({
            id: lead.id,
            name: lead.name,
            status: lead.status
        })
        setActionDialogOpen(true)
    }

    const handleEditLead = (lead: Lead) => {
        setSelectedEditLead(lead)
        setEditDialogOpen(true)
    }

    const handleScheduleResult = (leadId: string) => {
        setSelectedScheduleLeadId(leadId)
        setAssignDemoOpen(true)
    }

    const handleBulkSchedule = () => {
        if (selectedLeads.length === 0) return
        setSelectedScheduleLeadId(null)
        setAssignDemoOpen(true)
    }

    const toggleSelectAll = () => {
        if (selectedLeads.length === filteredLeads.length) {
            setSelectedLeads([])
        } else {
            setSelectedLeads(filteredLeads.map(l => l.id))
        }
    }

    const toggleSelectLead = (leadId: string) => {
        if (selectedLeads.includes(leadId)) {
            setSelectedLeads(selectedLeads.filter(id => id !== leadId))
        } else {
            setSelectedLeads([...selectedLeads, leadId])
        }
    }

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-orange-500 rounded-xl shadow-lg shadow-orange-200 dark:shadow-none">
                            <MonitorPlay className="w-6 h-6 text-white" />
                        </div>
                        Demo Sessions
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                        Manage your scheduled demos and trial sessions
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-black uppercase tracking-widest text-slate-500">
                        {filteredLeads.length} Active Demos
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Card className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/50 shadow-xl group overflow-hidden relative">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-orange-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                        <CardContent className="p-6 relative z-10 text-center">
                            <div className="p-2 bg-orange-500/10 rounded-xl mb-4 mx-auto w-fit">
                                <MonitorPlay className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Scheduled Demos</p>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mt-1">{filteredLeads.length}</h3>
                                <div className="text-[10px] font-bold text-slate-500 mt-1 flex items-center justify-center gap-1">
                                    <TrendingUp className="w-3 h-3 text-slate-400" />
                                    Live Queue
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Filters Section */}
            <div className="flex flex-col md:flex-row gap-4 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl relative">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search demos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all font-medium text-sm"
                    />
                </div>

                <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="md:w-64 px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all font-medium text-sm appearance-none"
                >
                    <option value="ALL">All Courses</option>
                    {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                            {course.name}
                        </option>
                    ))}
                </select>

                <AnimatePresence>
                    {selectedLeads.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="bg-orange-600 text-white px-6 py-2 rounded-xl flex items-center gap-4 shadow-lg shadow-orange-200 dark:shadow-none"
                        >
                            <span className="text-xs font-black uppercase tracking-widest">{selectedLeads.length} Selected</span>
                            <button
                                onClick={handleBulkSchedule}
                                className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors"
                            >
                                Schedule Batch
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Main Table Content */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <TableHead className="w-[50px] px-8 py-5">
                                    <Checkbox
                                        checked={filteredLeads.length > 0 && selectedLeads.length === filteredLeads.length}
                                        onCheckedChange={toggleSelectAll}
                                        className="border-slate-300 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                    />
                                </TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Profile</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Interest</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</TableHead>
                                <TableHead className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</TableHead>
                            </tr>
                        </TableHeader>
                        <TableBody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            {filteredLeads.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center text-slate-500">
                                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-6">
                                                <MonitorPlay className="w-8 h-8 text-slate-300" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Demos Found</h3>
                                            <p className="text-slate-500 mt-2 font-medium">Try adjusting your filters.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredLeads.map((lead) => (
                                    <TableRow key={lead.id} className={cn("group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300 border-none", selectedLeads.includes(lead.id) && "bg-orange-500/5")}>
                                        <TableCell className="px-8 py-5">
                                            <Checkbox
                                                checked={selectedLeads.includes(lead.id)}
                                                onCheckedChange={() => toggleSelectLead(lead.id)}
                                                className="border-slate-300 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                            />
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-black shadow-lg">
                                                    {getInitials(lead.name)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">
                                                        {lead.name}
                                                    </p>
                                                    <p className="text-[10px] font-black text-slate-400 tracking-tighter">
                                                        ADDED {new Date(lead.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                                                    <Phone className="w-3 h-3 text-slate-400" />
                                                    {lead.phone}
                                                </div>
                                                {lead.email && (
                                                    <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
                                                        <Mail className="w-3 h-3" />
                                                        {lead.email}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            {lead.interestedCourse ? (
                                                <Badge variant="outline" className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
                                                    {lead.interestedCourse.code}
                                                </Badge>
                                            ) : (
                                                <span className="text-slate-400 text-[10px] font-black">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className="inline-flex px-3 py-1 rounded-lg border border-orange-200/50 bg-orange-500/10 text-[10px] font-black uppercase tracking-widest text-orange-600">
                                                DEMO
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {!lead.demoBatch ? (
                                                    <button
                                                        onClick={() => handleScheduleResult(lead.id)}
                                                        className="px-4 py-2 bg-orange-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-700 transition-all active:scale-95 shadow-md shadow-orange-100 dark:shadow-none"
                                                    >
                                                        Schedule
                                                    </button>
                                                ) : (
                                                    lead.demoBatch.status === 'COMPLETED' ? (
                                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-200/50">
                                                            <CheckCircle2 className="w-3 h-3" />
                                                            Done
                                                        </div>
                                                    ) : (
                                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-600 text-[10px] font-black uppercase tracking-widest border border-blue-200/50" title={lead.demoBatch.faculty?.name || 'Faculty'}>
                                                            <Clock className="w-3 h-3" />
                                                            Scheduled
                                                        </div>
                                                    )
                                                )}

                                                <button
                                                    onClick={() => handleOpenAction(lead)}
                                                    className="p-2.5 text-orange-600 hover:bg-orange-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm"
                                                    title="Lead actions"
                                                >
                                                    <FileText className="h-4 w-4" />
                                                </button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button className="p-2.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95 shadow-sm">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-white/20 dark:border-slate-800/50 rounded-2xl shadow-2xl">
                                                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                                                        <DropdownMenuItem onClick={() => handleEditLead(lead)} className="rounded-xl focus:bg-orange-600 focus:text-white transition-colors cursor-pointer font-bold">
                                                            <ArrowUpRight className="mr-2 h-4 w-4" />
                                                            Edit Lead
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <LeadActionDialog
                open={actionDialogOpen}
                onOpenChange={setActionDialogOpen}
                leadId={selectedActionLead?.id || null}
                leadName={selectedActionLead?.name || null}
                currentStatus={selectedActionLead?.status}
                onSaved={() => window.location.reload()}
                onConvert={() => {
                    if (selectedActionLead) {
                        window.location.href = `/dashboard/students/new?leadId=${selectedActionLead.id}`
                    }
                }}
                mode="DEMO"
            />

            <EditLeadDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                lead={selectedEditLead}
                courses={courses}
                onSaved={() => window.location.reload()}
            />

            <AssignDemoDialog
                open={assignDemoOpen}
                onOpenChange={setAssignDemoOpen}
                selectedLeadIds={selectedScheduleLeadId ? [selectedScheduleLeadId] : selectedLeads}
                faculties={faculties.map(f => ({ id: f.id, name: f.name || 'Unknown' }))}
                onSuccess={() => window.location.reload()}
            />
        </motion.div>
    )
}
