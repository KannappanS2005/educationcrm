"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, FileText, ExternalLink, Clock, Loader2, Save, ChevronRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { createTest } from "@/actions/test"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Test {
    id: string
    title: string
    date: Date
    duration: string | null
    totalMarks: number
    status: string
    batch: {
        name: string
        course: {
            name: string
            code: string
        }
    }
    _count?: {
        results: number
    }
    link?: string | null
}

interface Batch {
    id: string
    name: string
    course: {
        name: string
        code: string
    }
}

interface TestsClientProps {
    initialTests: any[] // Using any to avoid complex nested types matching Prisma return
    batches: Batch[]
}

// ... imports (will update in next step if needed)

export function TestsClient({ initialTests, batches }: TestsClientProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    // New Test Form State
    const [title, setTitle] = useState("")
    const [batchId, setBatchId] = useState("")
    const [date, setDate] = useState("")
    const [duration, setDuration] = useState("")
    const [totalMarks, setTotalMarks] = useState(100)
    const [link, setLink] = useState("")
    const [description, setDescription] = useState("")

    const handleCreateTest = async () => {
        if (!title || !batchId || !date || !totalMarks) {
            toast.error("Please fill in all required fields")
            return
        }

        setLoading(true)
        try {
            const result = await createTest({
                title,
                batchId,
                date: new Date(date),
                totalMarks,
                duration,
                link,
                description
            })

            if (result.success) {
                toast.success("Test created successfully!")
                setIsDialogOpen(false)

                // Reset form
                setTitle("")
                setBatchId("")
                setDate("")
                setDuration("")
                setLink("")
                setDescription("")

                // Refresh to show new test
                router.refresh()
            } else {
                toast.error(result.error || "Failed to create test")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 p-1"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-amber-600 rounded-xl shadow-lg shadow-amber-200 dark:shadow-none animate-bounce-slow">
                            <FileText className="w-6 h-6 text-white" />
                        </div>
                        Tests & Assessments
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        Manage tests, quizzes, and student evaluations
                    </p>
                </div>

                <div className="flex items-center gap-4 relative z-10 w-full md:w-auto">
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="h-12 px-8 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black uppercase tracking-widest text-xs shadow-lg shadow-amber-200 dark:shadow-none transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                <Plus className="w-4 h-4" />
                                Create Test
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px] bg-white/90 dark:bg-slate-950/90 backdrop-blur-2xl border-white/20 dark:border-slate-800/50 rounded-[2.5rem] shadow-2xl overflow-hidden">
                            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl p-4" />

                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Create New Assessment</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">
                                    Schedule a new test for your batch.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-6 py-6 overflow-y-auto max-h-[60vh] custom-scrollbar px-1">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Select Batch *</Label>
                                    <Select value={batchId} onValueChange={setBatchId}>
                                        <SelectTrigger className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold">
                                            <SelectValue placeholder="Choose a batch" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl border-white/10 dark:border-slate-800/50 backdrop-blur-xl">
                                            {batches.map(batch => (
                                                <SelectItem key={batch.id} value={batch.id} className="font-bold">
                                                    {batch.name} <span className="text-[10px] opacity-50 ml-2">({batch.course.code})</span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Test Title *</Label>
                                    <Input
                                        placeholder="e.g. Mid-Term Proficiency Exam"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="h-12 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Schedule Date *</Label>
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 z-10" />
                                            <Input
                                                type="date"
                                                value={date}
                                                onChange={(e) => setDate(e.target.value)}
                                                className="h-12 pl-11 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Total Marks *</Label>
                                        <div className="relative">
                                            <FileText className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 z-10" />
                                            <Input
                                                type="number"
                                                placeholder="100"
                                                value={totalMarks}
                                                onChange={(e) => setTotalMarks(Number(e.target.value))}
                                                className="h-12 pl-11 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Duration</Label>
                                        <div className="relative">
                                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 z-10" />
                                            <Input
                                                placeholder="e.g. 90 mins"
                                                value={duration}
                                                onChange={(e) => setDuration(e.target.value)}
                                                className="h-12 pl-11 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Online Link (Optional)</Label>
                                        <div className="relative">
                                            <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500 z-10" />
                                            <Input
                                                placeholder="Google Form / Quiz URL"
                                                value={link}
                                                onChange={(e) => setLink(e.target.value)}
                                                className="h-12 pl-11 bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Instructions / Description</Label>
                                    <Textarea
                                        placeholder="Add important notes for students..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="min-h-[100px] bg-white/50 dark:bg-slate-900/50 border-white/20 dark:border-slate-800/50 rounded-2xl focus:ring-amber-500 font-bold p-4"
                                    />
                                </div>
                            </div>

                            <DialogFooter className="mt-8 flex flex-col md:flex-row gap-3">
                                <Button
                                    variant="ghost"
                                    onClick={() => setIsDialogOpen(false)}
                                    className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleCreateTest}
                                    disabled={loading}
                                    className="h-12 px-10 rounded-[1.5rem] bg-gradient-to-r from-amber-600 to-orange-600 text-white font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:scale-105 active:scale-95 transition-all"
                                >
                                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" /> : <Save className="mr-2 h-4 w-4" />}
                                    Create Assessment
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Tests Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 px-1">
                {initialTests.map((test, i) => (
                    <motion.div
                        key={test.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        whileHover={{ y: -5 }}
                        className="group"
                    >
                        <Link href={`/dashboard/faculty/tests/${test.id}`} className="block h-full">
                            <Card className="h-full bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/50 rounded-[2.5rem] shadow-xl hover:shadow-2xl transition-all duration-500 group-hover:bg-white dark:group-hover:bg-slate-900 overflow-hidden relative">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full -mt-10 -mr-10 group-hover:scale-150 transition-transform duration-700" />

                                <CardHeader className="pb-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <Badge className={cn(
                                            "font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-xl border border-transparent",
                                            test.status === 'PUBLISHED' ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' :
                                                test.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                                                    'bg-slate-500/10 text-slate-600 dark:text-slate-400'
                                        )}>
                                            {test.status}
                                        </Badge>
                                        <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <CardTitle className="text-xl font-black text-slate-900 dark:text-white line-clamp-2 leading-tight group-hover:text-amber-600 transition-colors">
                                        {test.title}
                                    </CardTitle>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Batch: {test.batch.name}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">{test.batch.course.code}</span>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-6 pt-2">
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="p-3 bg-white/50 dark:bg-slate-950/30 rounded-2xl border border-white/10 dark:border-slate-800/50 flex flex-col items-center justify-center">
                                            <span className="text-[8px] font-black uppercase text-slate-400 mb-1">Marks</span>
                                            <span className="text-lg font-black text-slate-900 dark:text-white">{test.totalMarks}</span>
                                        </div>
                                        <div className="p-3 bg-white/50 dark:bg-slate-950/30 rounded-2xl border border-white/10 dark:border-slate-800/50 flex flex-col items-center justify-center">
                                            <span className="text-[8px] font-black uppercase text-slate-400 mb-1">Mins</span>
                                            <span className="text-lg font-black text-slate-900 dark:text-white">{test.duration || '--'}</span>
                                        </div>
                                        <div className="p-3 bg-white/50 dark:bg-slate-950/30 rounded-2xl border border-white/10 dark:border-slate-800/50 flex flex-col items-center justify-center">
                                            <span className="text-[8px] font-black uppercase text-slate-400 mb-1">Graded</span>
                                            <span className="text-lg font-black text-indigo-600">{test._count?.results || 0}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/50 pt-4">
                                        <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-400">
                                            <Calendar className="w-3.5 h-3.5 text-amber-500" />
                                            {format(new Date(test.date), "MMM d, yyyy")}
                                        </div>
                                        {test.link && (
                                            <div className="flex items-center gap-3 text-xs font-bold text-amber-600 truncate">
                                                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                                                <span className="truncate">{test.link}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Click to Manage</span>
                                        <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 transform group-hover:translate-x-1 transition-transform">
                                            <ChevronRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    </motion.div>
                ))}

                {initialTests.length === 0 && (
                    <div className="col-span-full py-40 flex flex-col items-center justify-center border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[4rem] bg-white/20 dark:bg-slate-900/20 text-center opacity-40">
                        <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-xl">
                            <FileText className="h-10 w-10 text-slate-300" />
                        </div>
                        <p className="text-2xl font-black text-slate-400 uppercase tracking-widest italic leading-tight">No assessments found<br /><span className="text-sm">Ready to evaluate?</span></p>
                    </div>
                )}
            </div>
        </motion.div>
    )
}
