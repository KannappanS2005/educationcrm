"use client"

import { useState } from "react"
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
import { Loader2, UserPlus } from "lucide-react"
import { addStudentsToBatch, getStudentsByMonthAndCourse } from "@/actions/batch"
import { useRouter } from "next/navigation"

interface AddStudentToBatchDialogProps {
    batchId: string
    courseId: string
    courseName?: string
}

export function AddStudentToBatchDialog({ batchId, courseId, courseName }: AddStudentToBatchDialogProps) {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetchingStudents, setFetchingStudents] = useState(false)

    const [month, setMonth] = useState<string>((new Date().getMonth() + 1).toString())
    const [year, setYear] = useState<string>(new Date().getFullYear().toString())

    const [students, setStudents] = useState<any[]>([])
    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])

    // Update students state to handle 'any' properly
    interface StudentType {
        id: string
        lead?: { name: string }
        enrollmentDate: string | Date
        batchId?: string
        batch?: { name: string }
    }

    const handleFetchStudents = async () => {
        setFetchingStudents(true)
        try {
            const data = await getStudentsByMonthAndCourse(parseInt(month), parseInt(year), courseId)
            // Filter out students already in THIS batch
            const availableStudents = data.filter((s: any) => s.batchId !== batchId)
            setStudents(availableStudents)

            if (availableStudents.length === 0) {
                toast.info("No new students found for this month.")
            }
        } catch (error) {
            toast.error("Failed to fetch students")
        } finally {
            setFetchingStudents(false)
        }
    }

    const handleAdd = async () => {
        if (selectedStudentIds.length === 0) {
            toast.error("Please select at least one student")
            return
        }

        setLoading(true)
        try {
            await addStudentsToBatch(batchId, selectedStudentIds)
            toast.success("Students added to batch successfully")
            setOpen(false)
            setStudents([])
            setSelectedStudentIds([])
            router.refresh()
        } catch (error) {
            toast.error("Failed to add students")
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

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" /> Add Students
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-950">
                <DialogHeader>
                    <DialogTitle>Add Students to Batch</DialogTitle>
                    <DialogDescription>
                        Find students to add to the current batch.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {/* Course is fixed */}
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Course</Label>
                        <div className="col-span-3 font-medium text-sm">
                            {courseName || "Current Course"}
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
                                        id={`add-student-${student.id}`}
                                        checked={selectedStudentIds.includes(student.id)}
                                        onCheckedChange={() => toggleStudent(student.id)}
                                    />
                                    <div className="grid gap-0.5">
                                        <Label htmlFor={`add-student-${student.id}`} className="font-medium cursor-pointer">
                                            {student.lead?.name || "Unnamed Student"}
                                        </Label>
                                        <div className="flex items-center text-xs text-muted-foreground">
                                            <span>Joined: {new Date(student.enrollmentDate).toLocaleDateString()}</span>
                                            {student.batchId ? (
                                                <span className="text-amber-600 ml-1 font-medium">
                                                    (In {student.batch?.name || "another batch"})
                                                </span>
                                            ) : (
                                                <span className="text-green-600 ml-1 font-medium">(Unassigned)</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {students.length === 0 && !fetchingStudents && (
                                <div className="text-center text-muted-foreground py-8 text-sm">
                                    No students found.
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
                    <Button onClick={handleAdd} disabled={loading || selectedStudentIds.length === 0}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Selected"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
