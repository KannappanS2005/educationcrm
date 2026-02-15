"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Pagination } from "@/components/ui/pagination"
import { Search, Plus, RefreshCw, Eye, UserPlus } from "lucide-react"
import { LeadStatus } from "@prisma/client"
import { SyncResultsDialog } from "@/components/leads/sync-results-dialog"
import { AddLeadDialog } from "@/components/leads/add-lead-dialog"
import { LeadDetailsDialog } from "@/components/leads/lead-details-dialog"
import { AssignDemoDialog } from "@/components/leads/assign-demo-dialog"
import { createLead, bulkDeleteLeads } from "@/actions/lead"
import { assignCounselorToLead, bulkAssignCounselor } from "@/actions/counselor"
import { motion, AnimatePresence } from "framer-motion"

interface Lead {
    id: string
    name: string
    email: string
    phone: string
    status: LeadStatus
    source: string
    createdAt: Date
    interestedCourse: { id: string; name: string } | null
    counselor: { id: string; name: string } | null
}

interface LeadsClientProps {
    initialLeads: Lead[]
    courses: { id: string; name: string }[]
    counselors: { id: string; name: string }[]
    faculties: { id: string; name: string }[]
}

export function LeadsClient({ initialLeads, courses, counselors, faculties }: LeadsClientProps) {
    const [leads, setLeads] = useState(initialLeads)
    const [filteredLeads, setFilteredLeads] = useState(initialLeads)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<string>("ALL")
    const [courseFilter, setCourseFilter] = useState<string>("ALL")
    const [dateFilter, setDateFilter] = useState("")

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 15

    // Selection state
    const [selectedLeads, setSelectedLeads] = useState<string[]>([])
    const [bulkCounselorId, setBulkCounselorId] = useState("")

    // Modal states
    const [syncDialogOpen, setSyncDialogOpen] = useState(false)
    const [addLeadDialogOpen, setAddLeadDialogOpen] = useState(false)
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
    const [assignDemoOpen, setAssignDemoOpen] = useState(false)
    const [selectedLead, setSelectedLead] = useState<any>(null)
    const [syncResults, setSyncResults] = useState<any>(null)
    const [syncing, setSyncing] = useState(false)
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [deleting, setDeleting] = useState(false)

    // Filter leads whenever filters change
    useEffect(() => {
        let filtered = leads

        // Status filter
        if (statusFilter !== "ALL") {
            filtered = filtered.filter(lead => lead.status === statusFilter)
        }

        // Course filter
        if (courseFilter !== "ALL") {
            filtered = filtered.filter(lead => lead.interestedCourse?.id === courseFilter)
        }

        // Date filter
        if (dateFilter) {
            const [year, month] = dateFilter.split('-')
            filtered = filtered.filter(lead => {
                const date = new Date(lead.createdAt)
                return date.getFullYear() === parseInt(year) && date.getMonth() === parseInt(month) - 1
            })
        }

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(lead =>
                lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.phone.includes(searchQuery)
            )
        }

        setFilteredLeads(filtered)
        setCurrentPage(1) // Reset to first page when filters change
        setSelectedLeads([]) // Clear selection when filters change
    }, [leads, statusFilter, courseFilter, dateFilter, searchQuery])

    // Paginated leads
    const totalPages = Math.ceil(filteredLeads.length / itemsPerPage)
    const paginatedLeads = filteredLeads.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const handleSync = async () => {
        setSyncing(true)
        try {
            const response = await fetch('/api/sync', {
                method: 'POST',
            })
            const result = await response.json()

            if (result.success) {
                setSyncResults({
                    added: result.result.added || 0,
                    duplicates: result.result.duplicates || 0,
                    total: result.result.total || 0
                })
                setSyncDialogOpen(true)
                window.location.reload()
            } else {
                alert(`Sync failed: ${result.error}`)
            }
        } catch (error) {
            console.error("Sync failed:", error)
            alert("Sync failed. Check console for details.")
        } finally {
            setSyncing(false)
        }
    }

    const handleAddLead = async (data: any) => {
        const payload = {
            ...data,
            interestedCourseId: data.courseId
        }
        const result = await createLead(payload)
        if (result.success) {
            window.location.reload()
        }
    }

    const handleAssignCounselor = async (leadId: string, counselorId: string) => {
        const result = await assignCounselorToLead(leadId, counselorId)
        if (result.success) {
            window.location.reload()
        }
    }

    const handleViewDetails = (lead: Lead) => {
        setSelectedLead(lead)
        setDetailsDialogOpen(true)
    }

    const handleSelectAll = () => {
        if (selectedLeads.length === paginatedLeads.length) {
            setSelectedLeads([])
        } else {
            setSelectedLeads(paginatedLeads.map(l => l.id))
        }
    }

    const handleSelectLead = (leadId: string) => {
        if (selectedLeads.includes(leadId)) {
            setSelectedLeads(selectedLeads.filter(id => id !== leadId))
        } else {
            setSelectedLeads([...selectedLeads, leadId])
        }
    }

    const handleBulkAssign = async () => {
        if (selectedLeads.length === 0 || !bulkCounselorId) return

        const result = await bulkAssignCounselor(selectedLeads, bulkCounselorId)
        if (result.success) {
            setSelectedLeads([])
            setBulkCounselorId("")
            window.location.reload()
        }
    }

    const handleBulkDelete = async () => {
        if (selectedLeads.length === 0) return
        setDeleteConfirmOpen(true)
    }

    const confirmDelete = async () => {
        setDeleting(true)
        try {
            const result = await bulkDeleteLeads(selectedLeads)
            if (result.success) {
                setSelectedLeads([])
                setDeleteConfirmOpen(false)
                window.location.reload()
            } else {
                alert(`Delete failed: ${result.error}`)
            }
        } catch (error) {
            console.error("Delete failed:", error)
            alert("Delete failed. Check console for details.")
        } finally {
            setDeleting(false)
        }
    }

    const handleBulkAssignDemo = () => {
        if (selectedLeads.length === 0) return
        setAssignDemoOpen(true)
    }

    const getStatusColor = (status: LeadStatus) => {
        switch (status) {
            case "NEW": return "bg-blue-100 text-blue-800"
            case "CONTACTED": return "bg-yellow-100 text-yellow-800"
            case "DEMO": return "bg-purple-100 text-purple-800"
            case "STUDENT": return "bg-green-100 text-green-800"
            case "LOST": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-200 dark:shadow-none">
                            <Plus className="w-6 h-6 text-white" />
                        </div>
                        Leads Pipeline
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        Manage your inquiries and convert them to students
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <button
                        onClick={() => setAddLeadDialogOpen(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none font-bold active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Add Lead
                    </button>
                    <button
                        onClick={handleSync}
                        disabled={syncing}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-white dark:hover:bg-slate-700 transition-all font-bold disabled:opacity-50 active:scale-95 shadow-sm"
                    >
                        <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
                        {syncing ? 'Syncing...' : 'Sync Data'}
                    </button>
                </div>
            </div>

            {/* Filters Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl">
                <div className="md:col-span-2 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium"
                    />
                </div>

                <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium appearance-none"
                >
                    <option value="ALL">All Courses</option>
                    {courses.map((course) => (
                        <option key={course.id} value={course.id}>{course.name}</option>
                    ))}
                </select>

                <input
                    type="month"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium appearance-none"
                />
            </div>

            {/* Bulk Actions Bar */}
            <AnimatePresence>
                {selectedLeads.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="bg-blue-600 p-4 rounded-2xl flex items-center justify-between gap-4 flex-wrap shadow-2xl shadow-blue-500/20"
                    >
                        <div className="flex items-center gap-4">
                            <span className="font-bold text-white px-3 py-1 bg-white/20 rounded-lg">
                                {selectedLeads.length} Selected
                            </span>

                            {selectedLeads.every(id => leads.find(l => l.id === id)?.status === 'NEW') && (
                                <div className="flex items-center gap-2">
                                    <select
                                        value={bulkCounselorId}
                                        onChange={(e) => setBulkCounselorId(e.target.value)}
                                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-white/50 transition-all font-medium"
                                    >
                                        <option value="" className="text-slate-900">Assign Counselor...</option>
                                        {counselors.map((counselor) => (
                                            <option key={counselor.id} value={counselor.id} className="text-slate-900">
                                                {counselor.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleBulkAssign}
                                        disabled={!bulkCounselorId}
                                        className="px-6 py-2 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all font-bold disabled:opacity-50 active:scale-95"
                                    >
                                        Apply
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleBulkDelete}
                                className="px-6 py-2 bg-red-500/20 text-white border border-white/20 rounded-xl hover:bg-red-500/30 transition-all font-bold"
                            >
                                Remove
                            </button>
                            <button
                                onClick={() => setSelectedLeads([])}
                                className="px-6 py-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all font-bold"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Table Content */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <th className="px-8 py-5 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selectedLeads.length === paginatedLeads.length && paginatedLeads.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500/20"
                                    />
                                </th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Name</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Course</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Counselor</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            {paginatedLeads.map((lead) => (
                                <tr key={lead.id} className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <input
                                            type="checkbox"
                                            checked={selectedLeads.includes(lead.id)}
                                            onChange={() => handleSelectLead(lead.id)}
                                            className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500/20"
                                        />
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{lead.name}</div>
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{lead.source}</div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-medium text-slate-600 dark:text-slate-300">{lead.email}</div>
                                        <div className="text-xs font-bold text-slate-400 mt-0.5">{lead.phone}</div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            {lead.interestedCourse?.name || '-'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <Badge className={`rounded-lg px-3 py-1 font-bold text-[10px] uppercase tracking-wider ${getStatusColor(lead.status)} shadow-sm`}>
                                            {lead.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-5">
                                        {lead.counselor ? (
                                            <div className="text-sm font-bold text-blue-600 dark:text-blue-400">{lead.counselor.name}</div>
                                        ) : lead.status === 'NEW' ? (
                                            <select
                                                onChange={(e) => handleAssignCounselor(lead.id, e.target.value)}
                                                className="text-xs font-bold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Assign...</option>
                                                {counselors.map((counselor) => (
                                                    <option key={counselor.id} value={counselor.id}>{counselor.name}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <div className="text-xs font-bold text-slate-300">—</div>
                                        )}
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => handleViewDetails(lead)}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold text-xs hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View Profile
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredLeads.length === 0 && (
                    <div className="text-center py-24 bg-white/10 dark:bg-slate-900/10">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Not found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">No leads match your current filter criteria.</p>
                        <button
                            onClick={() => {
                                setStatusFilter("ALL")
                                setCourseFilter("ALL")
                                setDateFilter("")
                                setSearchQuery("")
                            }}
                            className="mt-6 text-blue-600 font-bold hover:underline"
                        >
                            Reset all filters
                        </button>
                    </div>
                )}

                {/* Pagination Area */}
                <div className="p-6 bg-slate-50/30 dark:bg-slate-900/30 border-t border-white/10 dark:border-slate-800/50">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredLeads.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>

            {/* Dialogs */}
            <SyncResultsDialog open={syncDialogOpen} onOpenChange={setSyncDialogOpen} results={syncResults} />
            <AddLeadDialog open={addLeadDialogOpen} onOpenChange={setAddLeadDialogOpen} courses={courses} onSubmit={handleAddLead} />
            <LeadDetailsDialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen} lead={selectedLead} onEdit={() => setDetailsDialogOpen(false)} />
            <AssignDemoDialog open={assignDemoOpen} onOpenChange={setAssignDemoOpen} selectedLeadIds={selectedLeads} onSuccess={() => { setSelectedLeads([]); window.location.reload(); }} faculties={faculties} />

            {/* Custom Delete Modal */}
            <AnimatePresence>
                {deleteConfirmOpen && (
                    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-white/20"
                        >
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-2x-large flex items-center justify-center mb-6">
                                <Plus className="w-8 h-8 text-red-600 rotate-45" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Remove Leads?</h3>
                            <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-8">
                                This will permanently delete <span className="text-slate-900 dark:text-white font-bold">{selectedLeads.length} selected leads</span>. This action cannot be undone.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setDeleteConfirmOpen(false)}
                                    disabled={deleting}
                                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                    className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg active:scale-95"
                                >
                                    {deleting ? 'Removing...' : 'Confirm'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
