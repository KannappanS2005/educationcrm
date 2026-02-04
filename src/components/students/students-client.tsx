"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Pagination } from "@/components/ui/pagination"
import { Search, Eye } from "lucide-react"
import { assignFacultyToStudent, bulkAssignFaculty } from "@/actions/faculty"
import Link from "next/link"

interface Student {
    id: string
    enrollmentDate: Date
    totalFee: number
    lead: {
        name: string
        phone: string
        email: string | null
    }
    course: {
        name: string
    }
    faculty: {
        id: string
        name: string
    } | null
    payments: {
        amount: number
    }[]
}

interface StudentsClientProps {
    initialStudents: Student[]
    facultyList: { id: string; name: string }[]
}

export function StudentsClient({ initialStudents, facultyList }: StudentsClientProps) {
    const [students, setStudents] = useState(initialStudents)
    const [filteredStudents, setFilteredStudents] = useState(initialStudents)
    const [searchQuery, setSearchQuery] = useState("")
    const [feeStatusFilter, setFeeStatusFilter] = useState<string>("ALL")

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 15

    // Selection state
    const [selectedStudents, setSelectedStudents] = useState<string[]>([])
    const [bulkFacultyId, setBulkFacultyId] = useState("")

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

        // Fee status filter
        if (feeStatusFilter !== "ALL") {
            filtered = filtered.filter(student => {
                const status = getFeeStatus(student.totalFee, student.payments)
                return status === feeStatusFilter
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

        setFilteredStudents(filtered)
        setCurrentPage(1)
        setSelectedStudents([])
    }, [students, feeStatusFilter, searchQuery])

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

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PAID":
                return <Badge className="bg-green-100 text-green-800">Paid</Badge>
            case "PARTIAL":
                return <Badge className="bg-yellow-100 text-yellow-800">Partial</Badge>
            case "PENDING":
                return <Badge className="bg-red-100 text-red-800">Pending</Badge>
            default:
                return <Badge>{status}</Badge>
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Students</h1>
                <p className="text-muted-foreground mt-1">
                    Enrolled students and fee status
                </p>
            </div>

            {/* Filters */}
            <Card className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, phone, or course..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    </div>

                    {/* Fee Status Filter */}
                    <div>
                        <select
                            value={feeStatusFilter}
                            onChange={(e) => setFeeStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="ALL">All Fee Status</option>
                            <option value="PAID">Paid</option>
                            <option value="PARTIAL">Partial</option>
                            <option value="PENDING">Pending</option>
                        </select>
                    </div>
                </div>

                {/* Active Filters Display */}
                {(feeStatusFilter !== "ALL" || searchQuery) && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                        <span className="text-sm text-gray-600">Active filters:</span>
                        {feeStatusFilter !== "ALL" && (
                            <Badge variant="outline" className="gap-1">
                                Fee Status: {feeStatusFilter}
                                <button onClick={() => setFeeStatusFilter("ALL")} className="ml-1">×</button>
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
                                setFeeStatusFilter("ALL")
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
            {selectedStudents.length > 0 && (
                <Card className="p-4 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-4">
                        <span className="font-medium text-blue-900">
                            {selectedStudents.length} student{selectedStudents.length > 1 ? 's' : ''} selected
                        </span>
                        <select
                            value={bulkFacultyId}
                            onChange={(e) => setBulkFacultyId(e.target.value)}
                            className="px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                        >
                            <option value="">Assign to faculty...</option>
                            {facultyList.map((faculty) => (
                                <option key={faculty.id} value={faculty.id}>
                                    {faculty.name}
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={handleBulkAssign}
                            disabled={!bulkFacultyId}
                            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Assign
                        </button>
                        <button
                            onClick={() => setSelectedStudents([])}
                            className="px-4 py-2 text-gray-700 hover:text-gray-900"
                        >
                            Clear selection
                        </button>
                    </div>
                </Card>
            )}

            {/* Students Table */}
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-left">
                                    <input
                                        type="checkbox"
                                        checked={selectedStudents.length === paginatedStudents.length && paginatedStudents.length > 0}
                                        onChange={handleSelectAll}
                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Course
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Fee Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Paid / Total
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Faculty
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {paginatedStudents.map((student) => {
                                const paid = student.payments.reduce((sum, p) => sum + p.amount, 0)
                                const status = getFeeStatus(student.totalFee, student.payments)

                                return (
                                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedStudents.includes(student.id)}
                                                onChange={() => handleSelectStudent(student.id)}
                                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{student.lead.name}</div>
                                            <div className="text-xs text-gray-500">{student.lead.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{student.course.name}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                ₹{paid.toLocaleString()} / ₹{student.totalFee.toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {student.faculty ? (
                                                <div className="text-sm text-gray-900">{student.faculty.name}</div>
                                            ) : (
                                                <select
                                                    onChange={(e) => handleAssignFaculty(student.id, e.target.value)}
                                                    className="text-sm px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                                                >
                                                    <option value="">Assign...</option>
                                                    {facultyList.map((faculty) => (
                                                        <option key={faculty.id} value={faculty.id}>
                                                            {faculty.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <Link href={`/dashboard/students/${student.id}`}>
                                                <button className="text-primary hover:text-primary/80 font-medium flex items-center gap-1">
                                                    <Eye className="w-4 h-4" />
                                                    Manage
                                                </button>
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {filteredStudents.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500">No students found matching your filters.</p>
                    </div>
                )}

                {/* Pagination */}
                {filteredStudents.length > 0 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredStudents.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                )}
            </Card>
        </div>
    )
}
