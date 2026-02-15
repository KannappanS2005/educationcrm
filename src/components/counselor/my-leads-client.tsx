"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Search, MoreHorizontal, Phone, Mail, FileText, Filter, ArrowUpRight, CheckCircle2, Clock, Users, Zap, TrendingUp } from "lucide-react"
import { EditLeadDialog } from "@/components/leads/edit-lead-dialog"
import { LeadActionDialog } from "./lead-action-dialog"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

import { Lead } from "@/types"

interface MyLeadsClientProps {
    initialLeads: Lead[]
    courses: { id: string; name: string }[]
}

export function MyLeadsClient({ initialLeads, courses }: MyLeadsClientProps) {
    const [leads, setLeads] = useState(initialLeads)
    const [searchQuery, setSearchQuery] = useState("")
    const [actionDialogOpen, setActionDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [selectedActionLead, setSelectedActionLead] = useState<{ id: string, name: string, status: string } | null>(null)
    const [selectedEditLead, setSelectedEditLead] = useState<Lead | null>(null)

    const [statusFilter, setStatusFilter] = useState("ALL")

    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 15

    const filteredLeads = leads.filter(
        (lead) =>
            (statusFilter === "ALL" || lead.status === statusFilter) &&
            (lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.phone.includes(searchQuery) ||
                (lead.email && lead.email.toLowerCase().includes(searchQuery.toLowerCase())))
    )

    // Pagination
    const totalPages = Math.ceil(filteredLeads.length / itemsPerPage)
    const paginatedLeads = filteredLeads.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    // Calculate Stats
    const newLeads = leads.filter(l => l.status === "NEW").length
    const contactedLeads = leads.filter(l => l.status === "CONTACTED").length

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "NEW": return "bg-indigo-500/10 text-indigo-600 border-indigo-200/50"
            case "CONTACTED": return "bg-purple-500/10 text-purple-600 border-purple-200/50"
            case "DEMO": return "bg-blue-500/10 text-blue-600 border-blue-200/50"
            case "STUDENT": return "bg-emerald-500/10 text-emerald-600 border-emerald-200/50"
            case "LOST": return "bg-rose-500/10 text-rose-600 border-rose-200/50"
            default: return "bg-slate-500/10 text-slate-600 border-slate-200/50"
        }
    }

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
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        My Pipeline
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Turn your inquiries into success stories
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-black uppercase tracking-widest text-slate-500">
                        {leads.length} Total Leads
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="New Inquiries"
                    value={newLeads}
                    icon={CheckCircle2}
                    color="indigo"
                    delay={0}
                />
                <StatCard
                    title="In Contact"
                    value={contactedLeads}
                    icon={Phone}
                    color="purple"
                    delay={0.1}
                />
            </div>

            {/* Filters Section */}
            <div className="flex flex-col md:flex-row gap-4 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search leads..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value)
                            setCurrentPage(1)
                        }}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-sm"
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value)
                        setCurrentPage(1)
                    }}
                    className="md:w-64 px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-sm appearance-none"
                >
                    <option value="ALL">All Statuses</option>
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                </select>
            </div>

            {/* Main Table Content */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <TableHead className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Profile</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Interest</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Source</TableHead>
                                <TableHead className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</TableHead>
                                <TableHead className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</TableHead>
                            </tr>
                        </TableHeader>
                        <TableBody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            {paginatedLeads.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center text-slate-500">
                                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-6">
                                                <Users className="w-8 h-8 text-slate-300" />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Leads Found</h3>
                                            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Try adjusting your search terms.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedLeads.map((lead) => (
                                    <TableRow key={lead.id} className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300 border-none">
                                        <TableCell className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black shadow-lg">
                                                    {getInitials(lead.name)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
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
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                                {lead.source}
                                            </span>
                                        </TableCell>
                                        <TableCell className="px-6 py-5">
                                            <div className={cn("inline-flex px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest", getStatusStyle(lead.status))}>
                                                {lead.status}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleOpenAction(lead)}
                                                    className="p-2.5 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm"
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
                                                        <DropdownMenuItem onClick={() => handleEditLead(lead)} className="rounded-xl focus:bg-indigo-600 focus:text-white transition-colors cursor-pointer">
                                                            <ArrowUpRight className="mr-2 h-4 w-4" />
                                                            <span className="font-bold">Edit Lead</span>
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

                {/* Pagination Controls */}
                {filteredLeads.length > 0 && (
                    <div className="flex items-center justify-between p-8 border-t border-white/10 dark:border-slate-800/50 bg-slate-50/30 dark:bg-slate-950/30">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length}
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => {
                                    setCurrentPage(c => Math.max(1, c - 1))
                                    window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                                disabled={currentPage === 1}
                                className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 transition-all active:scale-95"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => {
                                    setCurrentPage(c => Math.min(totalPages, c + 1))
                                    window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-indigo-200 dark:shadow-none"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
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
            />

            <EditLeadDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                lead={selectedEditLead}
                courses={courses}
                onSaved={() => window.location.reload()}
            />
        </motion.div>
    )
}

function StatCard({ title, value, icon: Icon, color, delay }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
        >
            <Card className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/50 shadow-xl group overflow-hidden relative">
                <div className={`absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 bg-${color}-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`} />
                <CardContent className="p-6 relative z-10 text-center">
                    <div className={cn("p-2 rounded-xl mb-4 mx-auto w-fit", `bg-${color}-500/10`)}>
                        <Icon className={cn("w-5 h-5", `text-${color}-600`)} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">{title}</p>
                        <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mt-1">{value}</h3>
                        <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-center gap-1">
                            <TrendingUp className="w-3 h-3 text-slate-400" />
                            Active Stream
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}
