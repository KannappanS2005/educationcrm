"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Search, GraduationCap, Phone, Mail, Calendar, BookOpen } from "lucide-react"
import { format } from "date-fns"
import { motion, AnimatePresence } from "framer-motion"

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
        code: string
    }
}

interface FacultyStudentsClientProps {
    students: Student[]
}

export function FacultyStudentsClient({ students }: FacultyStudentsClientProps) {
    const [searchQuery, setSearchQuery] = useState("")

    const filteredStudents = students.filter((student) =>
        student.lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.lead.phone.includes(searchQuery) ||
        (student.lead.email && student.lead.email.toLowerCase().includes(searchQuery.toLowerCase()))
    )

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-purple-600 rounded-xl shadow-lg shadow-purple-200 dark:shadow-none animate-bounce-slow">
                            <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        My Students
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                        View and manage students enrolled in your batches
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <div className="relative group/search w-full md:w-72">
                        <div className="absolute inset-0 bg-purple-500/20 blur-xl opacity-0 group-focus-within/search:opacity-100 transition-opacity rounded-2xl" />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within/search:text-purple-500 transition-colors z-10" />
                        <Input
                            placeholder="Search by name, phone..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-11 h-12 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/50 rounded-2xl focus:ring-purple-500 focus:border-purple-500 backdrop-blur-md relative z-10 font-medium"
                        />
                    </div>
                </div>
            </div>

            {/* Students Table Section */}
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent border-white/10 dark:border-slate-800/50">
                            <TableHead className="py-6 px-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Student Name</TableHead>
                            <TableHead className="py-6 px-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Contact Info</TableHead>
                            <TableHead className="py-6 px-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Batch & Course</TableHead>
                            <TableHead className="py-6 px-8 font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 text-right">Enrollment</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <AnimatePresence>
                            {filteredStudents.length === 0 ? (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={4} className="h-64 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-4 opacity-40">
                                            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-3xl">
                                                <GraduationCap className="h-12 w-12 text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black uppercase tracking-widest text-slate-500">No students found</p>
                                                <p className="text-[10px] font-bold mt-1 uppercase tracking-tighter">Try adjusting your search criteria</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredStudents.map((student, i) => (
                                    <motion.tr
                                        key={student.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="group transition-colors hover:bg-white/50 dark:hover:bg-slate-800/30 border-white/10 dark:border-slate-800/50"
                                    >
                                        <TableCell className="py-5 px-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center font-black text-xs shadow-lg shadow-purple-200 dark:shadow-none transition-transform group-hover:scale-110">
                                                    {student.lead.name[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900 dark:text-white leading-tight">{student.lead.name}</div>
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">ID: {student.id.slice(-6).toUpperCase()}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-5 px-8">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                                                    <Phone className="w-3.5 h-3.5 text-purple-500" />
                                                    {student.lead.phone}
                                                </div>
                                                {student.lead.email && (
                                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                                                        <Mail className="w-3.5 h-3.5" />
                                                        {student.lead.email}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-5 px-8">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-200/50 font-black text-[10px]">
                                                        {student.course.code}
                                                    </Badge>
                                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-300 truncate max-w-[200px]">
                                                        {student.course.name}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-5 px-8 text-right">
                                            <div className="flex flex-col items-end">
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                                                    <Calendar className="w-4 h-4 text-slate-400" />
                                                    {format(new Date(student.enrollmentDate), "MMM d, yyyy")}
                                                </div>
                                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Enrolled Date</div>
                                            </div>
                                        </TableCell>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </div>
        </motion.div>
    )
}
