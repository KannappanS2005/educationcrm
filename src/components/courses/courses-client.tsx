"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, GraduationCap, Pencil, Plus } from "lucide-react"
import { CourseDialog } from "./course-dialog"
import { motion, AnimatePresence } from "framer-motion"

interface Course {
    id: string
    name: string
    code: string
    description: string | null
    fees: number
    duration: string | null
    studentsEnrolled: number
}

interface CoursesClientProps {
    initialCourses: Course[]
}

export function CoursesClient({ initialCourses }: CoursesClientProps) {
    const [courses] = useState(initialCourses)
    const [editingCourse, setEditingCourse] = useState<Course | null>(null)
    const [addingCourse, setAddingCourse] = useState(false)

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
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        Courses
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        Manage educational programs and curriculum
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <button
                        onClick={() => setAddingCourse(true)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 dark:shadow-none font-bold active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Add Course
                    </button>
                    <Badge variant="outline" className="px-5 py-2 rounded-xl border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 text-sm font-bold">
                        {courses.length} Active
                    </Badge>
                </div>
            </div>

            {/* Statistics Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl relative overflow-hidden group"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Total Courses</p>
                            <p className="text-4xl font-black text-slate-900 dark:text-white">{courses.length}</p>
                        </div>
                        <div className="p-4 bg-blue-500/10 rounded-2xl">
                            <BookOpen className="h-8 w-8 text-blue-600" />
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 h-1 bg-blue-500 w-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                </motion.div>

                <motion.div
                    whileHover={{ y: -5 }}
                    className="p-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-xl relative overflow-hidden group"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-purple-500 mb-1">Enrolled Students</p>
                            <p className="text-4xl font-black text-slate-900 dark:text-white">
                                {courses.reduce((sum, c) => sum + c.studentsEnrolled, 0)}
                            </p>
                        </div>
                        <div className="p-4 bg-purple-500/10 rounded-2xl">
                            <GraduationCap className="h-8 w-8 text-purple-600" />
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 h-1 bg-purple-500 w-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                </motion.div>
            </div>

            {/* Main Content Table */}
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-white/20 dark:border-slate-800/50">
                                <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Course Name</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Code</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Fees</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Enrolled</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Duration</th>
                                <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 dark:divide-slate-800/50">
                            {courses.map((course) => (
                                <tr key={course.id} className="group hover:bg-white/40 dark:hover:bg-slate-800/40 transition-all duration-300">
                                    <td className="px-8 py-5">
                                        <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{course.name}</div>
                                        {course.description && (
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1 line-clamp-1">
                                                {course.description}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-5">
                                        <Badge variant="secondary" className="rounded-lg px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase tracking-widest">
                                            {course.code}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-black text-slate-900 dark:text-white">
                                            ₹{(course.fees / 1000).toFixed(0)}k
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-lg border border-blue-100 dark:border-blue-900/30">
                                                {course.studentsEnrolled}
                                            </span>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-bold text-slate-500">{course.duration || '-'}</div>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => setEditingCourse(course)}
                                            className="p-3 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all active:scale-95 shadow-sm hover:shadow-blue-500/20"
                                            title="Edit course"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <CourseDialog
                key={editingCourse?.id || 'edit'}
                course={editingCourse}
                open={!!editingCourse}
                onOpenChange={(open) => !open && setEditingCourse(null)}
                onSaved={() => {
                    setEditingCourse(null)
                    window.location.reload()
                }}
            />

            <CourseDialog
                key="add"
                course={null}
                open={addingCourse}
                onOpenChange={setAddingCourse}
                onSaved={() => {
                    setAddingCourse(false)
                    window.location.reload()
                }}
            />
        </motion.div>
    )
}
