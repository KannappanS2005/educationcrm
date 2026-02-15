"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { Loader2, Plus, Users } from "lucide-react"
import { createBatch, getStudentsByMonthAndCourse, getFacultyCourses } from "@/actions/batch"

export function AddBatchDialog() {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetchingStudents, setFetchingStudents] = useState(false)

    const [name, setName] = useState("")
    const [courseId, setCourseId] = useState("")
    const [month, setMonth] = useState<string>((new Date().getMonth() + 1).toString())
    const [year, setYear] = useState<string>(new Date().getFullYear().toString())

    const [courses, setCourses] = useState<any[]>([])
    const [students, setStudents] = useState<any[]>([])
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])

    useEffect(() => {
        if (open) {
            // Load courses and auto-select
            getFacultyCourses().then(data => {
                setCourses(data || [])
                if (data && data.length > 0) {
                    setCourseId(data[0].id)
                }
            })
        }
    }, [open])

    const handleFetchStudents = async () => {
        if (!courseId) {
            toast.error("Please select a course first")
            return
        }

        setFetchingStudents(true)
        try {
            const data = await getStudentsByMonthAndCourse(parseInt(month), parseInt(year), courseId)
            setStudents(data)
            // Default select all students who are not in a batch yet?
            // Or just all found students? Ideally users filter for unbatched students.
            // For now, let's select all by default to make it easier.
            const unbatchedIds = data.filter((s: any) => !s.batchId).map((s: any) => s.id)
            setSelectedStudentIds(unbatchedIds)

            if (data.length === 0) {
                toast.info("No students found for this month.")
            }
        } catch (error) {
            toast.error("Failed to fetch students")
        } finally {
            setFetchingStudents(false)
        }
    }

    const handleCreate = async () => {
        if (!name || !courseId || selectedStudentIds.length === 0) {
            toast.error("Please fill all fields and select at least one student")
            return
        }

        setLoading(true)
        try {
            await createBatch({
                name,
                courseId,
                studentIds: selectedStudentIds,
                startDate: new Date(), // Default to now?
            })
            toast.success("Batch created successfully")
            setOpen(false)
            // Reset form
            setName("")
            setStudents([])
            setSelectedStudentIds([])
        } catch (error) {
            toast.error("Failed to create batch")
        } finally {
            setLoading(false)
        }
    }

    const toggleStudent = (id: string) => {
        setSelectedStudentIds(prev =>
            prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
        )
    }

    const months = [
        { value: "1", label: "January" },
        { value: "2", label: "February" },
        { value: "3", label: "March" },
        { value: "4", label: "April" },
        { value: "5", label: "May" },
        { value: "6", label: "June" },
        { value: "7", label: "July" },
        { value: "8", label: "August" },
        { value: "9", label: "September" },
        { value: "10", label: "October" },
        { value: "11", label: "November" },
        { value: "12", label: "December" },
    ]

    // Last 5 years
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" /> Add Batch
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-950">
                <DialogHeader>
                    <DialogTitle>Create New Batch</DialogTitle>
                    <DialogDescription>
                        Filter students by month and create a batch for them.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">
                            Batch Name
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="col-span-3"
                            placeholder="e.g. Jan 2026 Batch A"
                        />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="course" className="text-right">
                            Course
                        </Label>
                        <div className="col-span-3 py-2 font-medium">
                            {courses.length > 0 ? (
                                <span>{courses[0].name} ({courses[0].code})</span>
                            ) : (
                                <span className="text-muted-foreground text-sm">Loading course...</span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Period</Label>
                        <div className="col-span-3 flex gap-2">
                            <Select value={month} onValueChange={setMonth}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Month" />
                                </SelectTrigger>
                                <SelectContent>
                                    {months.map(m => (
                                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={year} onValueChange={setYear}>
                                <SelectTrigger className="w-[100px]">
                                    <SelectValue placeholder="Year" />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map(y => (
                                        <SelectItem key={y} value={y}>{y}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Button variant="outline" onClick={handleFetchStudents} disabled={fetchingStudents}>
                                {fetchingStudents ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch"}
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2 mt-4">
                        <Label>Students Found ({students.length})</Label>
                        <div className="border rounded-md p-2 h-[200px] overflow-y-auto space-y-2">
                            {students.map(student => (
                                <div key={student.id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded">
                                    <Checkbox
                                        id={`student-${student.id}`}
                                        checked={selectedStudentIds.includes(student.id)}
                                        onCheckedChange={() => toggleStudent(student.id)}
                                    />
                                    <div className="grid gap-0.5">
                                        <Label htmlFor={`student-${student.id}`} className="font-medium cursor-pointer">
                                            {student.lead?.name || "Unnamed Student"}
                                        </Label>
                                        <span className="text-xs text-muted-foreground">
                                            Joined: {new Date(student.enrollmentDate).toLocaleDateString()}
                                            {student.batchId && " (Already in a batch)"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                            {students.length === 0 && !fetchingStudents && (
                                <div className="text-center text-muted-foreground py-8 text-sm">
                                    No students found for this selection.
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {selectedStudentIds.length} students selected.
                        </p>
                    </div>

                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate} disabled={loading || selectedStudentIds.length === 0}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Batch"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
