"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Pagination } from "@/components/ui/pagination"
import { Button } from "@/components/ui/button" // Added
import { Search, Eye } from "lucide-react"
import { assignFacultyToStudent, bulkAssignFaculty } from "@/actions/faculty"
import { assignFeeMarketer, bulkAssignFeeMarketer } from "@/actions/student"
import Link from "next/link"
import { toast } from "sonner" // Added
import { StudentDetailsDialog } from "./student-details-dialog"
import { ManageFeesDialog } from "./manage-fees-dialog"
import { IndianRupee, GraduationCap, Users } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface Student {
    id: string
    createdAt: Date
    enrollmentDate: Date
    totalFee: number
    lead: {
        name: string
        phone: string
        email: string | null
        source: string
    }
    course: {
        name: string
    }
    faculty: {
        id: string
        name: string
    } | null
    feeMarketer: {
        id: string
        name: string
    } | null
    payments: {
        id: string
        amount: number
        date: Date | string
        method: string
        remarks?: string | null
    }[]
    nextPaymentDate?: Date | string | null
}

interface StudentsClientProps {
    initialStudents: Student[]
    facultyList: {
        id: string;
        name: string;
        courses: { id: string; name: string; code: string }[]
    }[]
    feeMarketerList?: {
        id: string
        name: string
    }[]
    hideFees?: boolean
    canAssignFaculty?: boolean
    userRole?: string
}

export function StudentsClient(props: StudentsClientProps) {
    const { initialStudents, facultyList, feeMarketerList = [], hideFees = false, canAssignFaculty = true } = props
    const isFeeRole = (props.userRole === 'FEEMARKETING')
    const [students, setStudents] = useState(initialStudents)
    const [filteredStudents, setFilteredStudents] = useState(initialStudents)
    const [searchQuery, setSearchQuery] = useState("")
    const [feeStatusFilter, setFeeStatusFilter] = useState<string>("ALL")
    const [courseFilter, setCourseFilter] = useState<string>("ALL")
    const [dateFilter, setDateFilter] = useState("")

    // Extract unique courses from students
    const uniqueCourses = Array.from(new Set(initialStudents.map(s => s.course.name))).sort()

    // Dialogs
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [manageFeesOpen, setManageFeesOpen] = useState(false)
    const [selectedStudentForDetails, setSelectedStudentForDetails] = useState<Student | null>(null)
    const [selectedStudentForFees, setSelectedStudentForFees] = useState<any | null>(null)

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 15

    // Selection state
    const [selectedStudents, setSelectedStudents] = useState<string[]>([])
    const [bulkFacultyId, setBulkFacultyId] = useState("")
    const [bulkFeeMarketerId, setBulkFeeMarketerId] = useState("")

    // FeeMarketing user check
    const isFeeMarketing = canAssignFaculty === false && hideFees === false

    // Helper to calculate fee status
    const getFeeStatus = (total: number, payments: any[]) => {
        const paid = payments.reduce((sum, p) => sum + p.amount, 0)
        if (paid >= total) return "PAID"
        if (paid === 0) return "PENDING"
        return "PARTIAL"
    }

    // Filter students whenever filters change
    useEffect(() => {
        let filtered = students

        // Fee Status Filter for FeeMarketing: Always exclude PAID
        if (isFeeRole) {
            filtered = filtered.filter(student => getFeeStatus(student.totalFee, student.payments) !== "PAID")
        }

        // Fee status filter (User selected)
        if (feeStatusFilter !== "ALL") {
            filtered = filtered.filter(student => {
                const status = getFeeStatus(student.totalFee, student.payments)
                return status === feeStatusFilter
            })
        }

        // Course filter
        if (courseFilter !== "ALL") {
            filtered = filtered.filter(student => student.course.name === courseFilter)
        }

        // Date filter
        if (dateFilter) {
            const [year, month] = dateFilter.split('-')
            filtered = filtered.filter(student => {
                const date = new Date(student.enrollmentDate)
                return date.getFullYear() === parseInt(year) && date.getMonth() === parseInt(month) - 1
            })
        }

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(student =>
                student.lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                student.lead.phone.includes(searchQuery) ||
                student.course.name.toLowerCase().includes(searchQuery.toLowerCase())
            )
        }

        // Sort: Students with no faculty first
        filtered.sort((a, b) => {
            if (!a.faculty && b.faculty) return -1
            if (a.faculty && !b.faculty) return 1
            return 0
        })

        setFilteredStudents(filtered)
        setCurrentPage(1)
        setSelectedStudents([])
    }, [students, feeStatusFilter, courseFilter, dateFilter, searchQuery, isFeeRole])

    // Paginated students
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage)
    const paginatedStudents = filteredStudents.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const handleAssignFaculty = async (studentId: string, facultyId: string) => {
        const result = await assignFacultyToStudent(studentId, facultyId)
        if (result.success) {
            window.location.reload()
        }
    }

    const handleAssignFeeMarketer = async (studentId: string, feeMarketerId: string) => {
        try {
            const res = await assignFeeMarketer(studentId, feeMarketerId)
            if (res.success) {
                toast.success("Fee Marketer assigned successfully")
                // Optimistic update
                setStudents(prev => prev.map(s => {
                    if (s.id === studentId) {
                        const marketer = feeMarketerList.find(f => f.id === feeMarketerId)
                        return { ...s, feeMarketer: marketer ? { id: marketer.id, name: marketer.name } : null }
                    }
                    return s
                }))
            } else {
                toast.error(res.error || "Failed to assign fee marketer")
            }
        } catch (error) {
            toast.error("An error occurred")
        }
    }

    const handleSelectAll = () => {
        if (selectedStudents.length === paginatedStudents.length) {
            setSelectedStudents([])
        } else {
            setSelectedStudents(paginatedStudents.map(s => s.id))
        }
    }

    const handleSelectStudent = (studentId: string) => {
        if (selectedStudents.includes(studentId)) {
            setSelectedStudents(selectedStudents.filter(id => id !== studentId))
        } else {
            setSelectedStudents([...selectedStudents, studentId])
        }
    }

    const handleBulkAssign = async () => {
        if (selectedStudents.length === 0 || !bulkFacultyId) return

        const result = await bulkAssignFaculty(selectedStudents, bulkFacultyId)
        if (result.success) {
            setSelectedStudents([])
            setBulkFacultyId("")
            window.location.reload()
        }
    }

    const handleBulkAssignFeeMarketer = async () => {
        if (selectedStudents.length === 0 || !bulkFeeMarketerId) return

        const result = await bulkAssignFeeMarketer(selectedStudents, bulkFeeMarketerId)
        if (result.success) {
            setSelectedStudents([])
            setBulkFeeMarketerId("")
            toast.success("Bulk fee marketer assignment successful")
            window.location.reload()
        } else {
            toast.error("Failed to bulk assign fee marketer")
        }
    }

    const handleHandover = async () => {
        if (selectedStudents.length === 0) return
        if (!confirm("Are you sure you want to handover these students? They will be removed from your active list but kept in records.")) return

        // Dynamic import to avoid circular dependencies if any or just good practice
        const { handoverStudents } = await import("@/actions/student")
        const result = await handoverStudents(selectedStudents)

        if (result.success) {
            toast.success("Students handed over successfully")
            window.location.reload()
        } else {
            toast.error("Failed to handover students")
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PAID":
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>
            case "PARTIAL":
                return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Partial</Badge>
            case "PENDING":
                return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Pending</Badge>
            default:
                return <Badge>{status}</Badge>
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
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-purple-600 rounded-xl shadow-lg shadow-purple-200 dark:shadow-none animate-bounce-slow">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        Students Directory
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                        Manage enrolled students and monitor progress
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <div className="px-5 py-2 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-black uppercase tracking-widest text-slate-500">
                        {filteredStudents.length} Active Records
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 dark:border-slate-800/50 shadow-xl">
                <div className="md:col-span-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-medium text-sm"
                    />
                </div>

                {!hideFees && (
                    <select
                        value={feeStatusFilter}
                        onChange={(e) => setFeeStatusFilter(e.target.value)}
                        className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-medium text-sm appearance-none"
                    >
                        <option value="ALL">All Fee Status</option>
                        {!isFeeRole && <option value="PAID">Paid</option>}
                        <option value="PARTIAL">Partial</option>
                        <option value="PENDING">Pending</option>
                    </select>
                )}

                <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-medium text-sm appearance-none"
                >
                    <option value="ALL">All Courses</option>
                    {uniqueCourses.map(course => (
                        <option key={course} value={course}>{course}</option>
                    ))}
                </select>

                <input
                    type="month"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-full px-4 py-3 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-medium text-sm appearance-none"
                />
            </div>

            {/* Selection Action Bar */}
            <AnimatePresence>
                {selectedStudents.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="bg-indigo-600 p-4 rounded-2xl flex items-center justify-between gap-4 flex-wrap shadow-2xl shadow-indigo-500/20"
                    >
                        <div className="flex items-center gap-4 flex-wrap">
                            <span className="font-bold text-white px-3 py-1 bg-white/20 rounded-lg">
                                {selectedStudents.length} Selected
                            </span>

                            {canAssignFaculty && (
                                <div className="flex items-center gap-2">
                                    <select
                                        value={bulkFacultyId}
                                        onChange={(e) => setBulkFacultyId(e.target.value)}
                                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-white/50 transition-all font-bold"
                                    >
                                        <option value="" className="text-slate-900">Assign Faculty...</option>
                                        <option value="AUTO" className="text-slate-900">✨ Auto-assign</option>
                                        {facultyList.map(f => (
                                            <option key={f.id} value={f.id} className="text-slate-900">{f.name}</option>
                                        ))}
                                    </select>
                                    <Button
                                        size="sm"
                                        onClick={handleBulkAssign}
                                        disabled={!bulkFacultyId}
                                        className="bg-white text-indigo-600 hover:bg-white/90 font-bold rounded-xl"
                                    >
                                        Assign
                                    </Button>
                                </div>
                            )}

                            {canAssignFaculty && (
                                <div className="flex items-center gap-2 border-l border-white/20 pl-4">
                                    <select
                                        value={bulkFeeMarketerId}
                                        onChange={(e) => setBulkFeeMarketerId(e.target.value)}
                                        className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-white/50 transition-all font-bold"
                                    >
                                        <option value="" className="text-slate-900">Fee Marketer...</option>
                                        {feeMarketerList.map(f => (
                                            <option key={f.id} value={f.id} className="text-slate-900">{f.name}</option>
                                        ))}
                                    </select>
                                    <Button
                                        size="sm"
                                        onClick={handleBulkAssignFeeMarketer}
                                        disabled={!bulkFeeMarketerId}
                                        className="bg-white text-purple-600 hover:bg-white/90 font-bold rounded-xl"
                                    >
                                        Assign FM
                                    </Button>
                                </div>
                            )}

                            {!isFeeRole && (props.userRole === 'COUNSELOR' || props.userRole === 'ADMIN') && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleHandover}
                                    className="bg-white/10 border-white/20 text-white hover:bg-white/20 font-bold rounded-xl"
                                >
                                    Handover / Archive
                                </Button>
                            )}
                        </div>

                        <button
                            onClick={() => setSelectedStudents([])}
                            className="px-4 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all font-bold text-xs"
                        >
                            Cancel
                        </button>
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
                                        checked={selectedStudents.length === paginatedStudents.length && paginatedStudents.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-5 h-5 rounded-lg border-slate-300 text-purple-600 focus:ring-purple-500/20"
                                    />
                                </th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Student</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Program</th>

                                {!isFeeRole && (
                                    <>
                                        <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Joined</th>
                                        <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Faculty</th>
                                        <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Marketer</th>
                                    </>
                                )}

                                {(isFeeRole || props.userRole === 'ADMIN') && (
                                    <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                                )}

                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            <AnimatePresence>
                                {paginatedStudents.map((student, i) => (
                                    <motion.tr
                                        key={student.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300"
                                    >
                                        <td className="px-8 py-5">
                                            <input
                                                type="checkbox"
                                                checked={selectedStudents.includes(student.id)}
                                                onChange={() => handleSelectStudent(student.id)}
                                                className="w-5 h-5 rounded-lg border-slate-300 text-purple-600 focus:ring-purple-500/20"
                                            />
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-purple-600 transition-colors">{student.lead.name}</div>
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{student.lead?.source || 'Direct Enrollment'}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{student.lead.email}</div>
                                            <div className="text-[10px] font-black text-slate-400 tracking-tighter mt-1">{student.lead.phone}</div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                                {student.course?.name || '-'}
                                            </div>
                                        </td>

                                        {!isFeeRole && (
                                            <>
                                                <td className="px-6 py-5 text-xs font-bold text-slate-500">
                                                    {new Date(student.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-5">
                                                    {student.faculty ? (
                                                        <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{student.faculty.name}</div>
                                                    ) : canAssignFaculty ? (
                                                        <select
                                                            onChange={(e) => handleAssignFaculty(student.id, e.target.value)}
                                                            className="text-[10px] font-black uppercase px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-purple-500"
                                                        >
                                                            <option value="">Assign...</option>
                                                            {facultyList
                                                                .filter(f => f.courses.some(c => c.name === student.course.name))
                                                                .map((f) => (
                                                                    <option key={f.id} value={f.id}>{f.name}</option>
                                                                ))}
                                                        </select>
                                                    ) : (
                                                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Unassigned</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-5">
                                                    {student.feeMarketer ? (
                                                        <div className="text-sm font-bold text-purple-600 dark:text-purple-400">{student.feeMarketer.name}</div>
                                                    ) : canAssignFaculty ? (
                                                        <select
                                                            onChange={(e) => handleAssignFeeMarketer(student.id, e.target.value)}
                                                            className="text-[10px] font-black uppercase px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-purple-500"
                                                        >
                                                            <option value="">FM...</option>
                                                            {feeMarketerList.map((f) => (
                                                                <option key={f.id} value={f.id}>{f.name}</option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Unassigned</span>
                                                    )}
                                                </td>
                                            </>
                                        )}

                                        {(isFeeRole || props.userRole === 'ADMIN') && (
                                            <td className="px-6 py-5">
                                                <div className="flex flex-col gap-1.5">
                                                    {getStatusBadge(getFeeStatus(student.totalFee, student.payments))}
                                                    <div className="text-[10px] font-black text-slate-400 tracking-tighter uppercase">
                                                        ₹{student.payments.reduce((s, p) => s + p.amount, 0).toLocaleString()} Paid
                                                    </div>
                                                </div>
                                            </td>
                                        )}

                                        <td className="px-8 py-5 text-right">
                                            {isFeeRole ? (
                                                <button
                                                    onClick={() => { setSelectedStudentForFees(student); setManageFeesOpen(true); }}
                                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-bold text-xs hover:bg-green-600 hover:text-white transition-all active:scale-95"
                                                >
                                                    <IndianRupee className="w-4 h-4" />
                                                    Manage Fees
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => { setSelectedStudentForDetails(student); setDetailsOpen(true); }}
                                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 font-bold text-xs hover:bg-purple-600 hover:text-white transition-all active:scale-95"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    View Profile
                                                </button>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {filteredStudents.length === 0 && (
                    <div className="text-center py-24 bg-white/10 dark:bg-slate-900/10">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                            <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Empty Directory</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">No students match your current search.</p>
                        <button onClick={() => { setFeeStatusFilter("ALL"); setCourseFilter("ALL"); setDateFilter(""); setSearchQuery(""); }} className="mt-6 text-purple-600 font-bold hover:underline">Reset Filters</button>
                    </div>
                )}

                <div className="p-6 bg-slate-50/30 dark:bg-slate-900/30 border-t border-white/10 dark:border-slate-800/50">
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredStudents.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>

            <StudentDetailsDialog open={detailsOpen} onOpenChange={setDetailsOpen} student={selectedStudentForDetails} hideFees={hideFees} />
            <ManageFeesDialog
                open={manageFeesOpen}
                onOpenChange={setManageFeesOpen}
                student={selectedStudentForFees ? {
                    id: selectedStudentForFees.id,
                    name: selectedStudentForFees.lead?.name || 'Unknown Student',
                    totalFee: selectedStudentForFees.totalFee,
                    payments: selectedStudentForFees.payments,
                    nextPaymentDate: selectedStudentForFees.nextPaymentDate
                } : undefined}
            />
        </motion.div>
    )
}
