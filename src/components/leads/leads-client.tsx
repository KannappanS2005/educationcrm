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
import { createLead } from "@/actions/lead"
import { assignCounselorToLead, bulkAssignCounselor } from "@/actions/counselor"
import { syncLeadsFromSheet } from "@/actions/lead"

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
}

export function LeadsClient({ initialLeads, courses, counselors }: LeadsClientProps) {
    const [leads, setLeads] = useState(initialLeads)
    const [filteredLeads, setFilteredLeads] = useState(initialLeads)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<string>("ALL")
    const [courseFilter, setCourseFilter] = useState<string>("ALL")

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
    const [selectedLead, setSelectedLead] = useState<any>(null)
    const [syncResults, setSyncResults] = useState<any>(null)
    const [syncing, setSyncing] = useState(false)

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
    }, [leads, statusFilter, courseFilter, searchQuery])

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
        const result = await createLead(data)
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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Leads Pipeline</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your inquiries and convert them to students
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setAddLeadDialogOpen(true)}
                        style={{ backgroundColor: '#3b82f6', color: 'white', padding: '8px 16px', borderRadius: '8px' }}
                        className="flex items-center gap-2 hover:opacity-90 transition-opacity"
                    >
                        <Plus className="w-4 h-4" />
                        Add Lead
                    </button>
                    <button
                        onClick={handleSync}
                        disabled={syncing}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                        {syncing ? 'Syncing...' : 'Sync Google Sheet'}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <Card className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, or phone..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="ALL">All Status</option>
                            <option value="NEW">New</option>
                            <option value="CONTACTED">Contacted</option>
                            <option value="DEMO">Demo</option>
                            <option value="STUDENT">Student</option>
                            <option value="LOST">Lost</option>
                        </select>
                    </div>

                    {/* Course Filter */}
                    <div>
                        <select
                            value={courseFilter}
                            onChange={(e) => setCourseFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="ALL">All Courses</option>
                            {courses.map((course) => (
                                <option key={course.id} value={course.id}>
                                    {course.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Active Filters Display */}
                {(statusFilter !== "ALL" || courseFilter !== "ALL" || searchQuery) && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                        <span className="text-sm text-gray-600">Active filters:</span>
                        {statusFilter !== "ALL" && (
                            <Badge variant="outline" className="gap-1">
                                Status: {statusFilter}
                                <button onClick={() => setStatusFilter("ALL")} className="ml-1">×</button>
                            </Badge>
                        )}
                        {courseFilter !== "ALL" && (
                            <Badge variant="outline" className="gap-1">
                                Course: {courses.find(c => c.id === courseFilter)?.name}
                                <button onClick={() => setCourseFilter("ALL")} className="ml-1">×</button>
                            </Badge>
                        )}
                        {searchQuery && (
                            <Badge variant="outline" className="gap-1">
                                Search: "{searchQuery}"
                                <button onClick={() => setSearchQuery("")} className="ml-1">×</button>
                            </Badge>
                        )}
                        <button
                            onClick={() => {
                                setStatusFilter("ALL")
                                setCourseFilter("ALL")
                                setSearchQuery("")
                            }}
                            className="text-sm text-primary hover:underline ml-auto"
                        >
                            Clear all
                        </button>
                    </div>
                )}
            </Card>

            {/* Bulk Actions */}
            {selectedLeads.length > 0 && (
                <Card className="p-4 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-4">
                        <span className="font-medium text-blue-900">
                            {selectedLeads.length} lead{selectedLeads.length > 1 ? 's' : ''} selected
                        </span>
                        <select
                            value={bulkCounselorId}
                            onChange={(e) => setBulkCounselorId(e.target.value)}
                            className="px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                        >
                            <option value="">Assign to counselor...</option>
                            {counselors.map((counselor) => (
                                <option key={counselor.id} value={counselor.id}>
                                    {counselor.name}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={handleBulkAssign}
                            disabled={!bulkCounselorId}
                            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Assign
                        </button>
                        <button
                            onClick={() => setSelectedLeads([])}
                            className="px-4 py-2 text-gray-700 hover:text-gray-900"
                        >
                            Clear selection
                        </button>
                    </div>
                </Card>
            )}

            {/* Leads Table */}
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selectedLeads.length === paginatedLeads.length && paginatedLeads.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Contact
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Course
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Counselor
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {paginatedLeads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedLeads.includes(lead.id)}
                                            onChange={() => handleSelectLead(lead.id)}
                                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                        />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{lead.name}</div>
                                        <div className="text-xs text-gray-500">{lead.source}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-900">{lead.email}</div>
                                        <div className="text-xs text-gray-500">{lead.phone}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">
                                            {lead.interestedCourse?.name || '-'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge className={getStatusColor(lead.status)}>
                                            {lead.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {lead.counselor ? (
                                            <div className="text-sm text-gray-900">{lead.counselor.name}</div>
                                        ) : (
                                            <select
                                                onChange={(e) => handleAssignCounselor(lead.id, e.target.value)}
                                                className="text-sm px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                                            >
                                                <option value="">Assign...</option>
                                                {counselors.map((counselor) => (
                                                    <option key={counselor.id} value={counselor.id}>
                                                        {counselor.name}
                                                    </option>
                                                ))}
                                            </select>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button
                                            onClick={() => handleViewDetails(lead)}
                                            className="text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredLeads.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No leads found matching your filters.</p>
                    </div>
                )}

                {/* Pagination */}
                {filteredLeads.length > 0 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredLeads.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                )}
            </Card>

            {/* Modals */}
            <SyncResultsDialog
                open={syncDialogOpen}
                onOpenChange={setSyncDialogOpen}
                results={syncResults}
            />
            <AddLeadDialog
                open={addLeadDialogOpen}
                onOpenChange={setAddLeadDialogOpen}
                courses={courses}
                onSubmit={handleAddLead}
            />
            <LeadDetailsDialog
                open={detailsDialogOpen}
                onOpenChange={setDetailsDialogOpen}
                lead={selectedLead}
            />
        </div>
    )
}
