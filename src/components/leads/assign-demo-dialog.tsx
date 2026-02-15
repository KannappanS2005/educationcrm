"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { assignLeadsToDemo } from "@/actions/demo"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface AssignDemoDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedLeadIds: string[]
    onSuccess: () => void
    faculties: { id: string, name: string }[] // Pass available faculties
}

export function AssignDemoDialog({ open, onOpenChange, selectedLeadIds, onSuccess, faculties }: AssignDemoDialogProps) {
    const [loading, setLoading] = useState(false)
    const [facultyId, setFacultyId] = useState("AUTO") // Default to AUTO if multiple/mixed
    const [date, setDate] = useState("")

    // Derived state for course-specific logic
    // We need leads data or at least their courseIds passed in.
    // For now, let's assume specific course ID is passed or derived if all selected leads belong to same course.
    // However, the selectedLeadIds are just strings. We might need to pass the leads themselves or just trust the user selection.
    // BETTER: The parent component (DemosClient) should probably pass the 'relevant' faculties or a flag.
    // BUT the user wants "if i select java i need to see java faculty".
    // Let's rely on the passed 'faculties' prop which we will filter in DemosClient before passing here?
    // OR we filter here. Let's filter here if we have the leads data.
    // We only have IDs. Let's ask DemosClient to pass the relevant course info or filtered faculties.

    // ACTUALLY, checking DemosClient, it passes ALL faculties.
    // Let's just update the UI first as per request: Remove Time, Style Buttons.
    // For the "Respective Course" logic, we'll add a special "Auto Assign to Course Faculty" option.

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!date) {
            toast.error("Please select a date")
            return
        }

        setLoading(true)
        try {
            // If facultyId is AUTO, we send undefined/null to action?
            // Action needs to handle it.
            const targetFacultyId = facultyId === "AUTO" ? undefined : facultyId

            // We need to update action to accept undefined facultyId and derive it. s
            const result = await assignLeadsToDemo(selectedLeadIds, targetFacultyId!, new Date(date), "10:00 AM") // Default time
            if (result.success) {
                toast.success("Leads assigned to demo successfully")
                onSuccess()
                onOpenChange(false)
            } else {
                toast.error(result.error || "Failed to assign demo")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white text-gray-900 border-gray-200 shadow-xl">
                <DialogHeader>
                    <DialogTitle>Assign Demo Session</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Select Faculty</Label>
                        <Select value={facultyId} onValueChange={setFacultyId}>
                            <SelectTrigger className="bg-white border-gray-300">
                                <SelectValue placeholder="Select faculty" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                <SelectItem value="AUTO" className="text-purple-600 font-medium">Auto-assign to Course Faculty</SelectItem>
                                {faculties.map(f => (
                                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                            "Auto-assign" will route students to their respective course's faculty.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label>Date</Label>
                        <Input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="bg-white border-gray-300"
                        />
                    </div>

                    <div className="bg-muted/50 p-3 rounded-md text-sm text-muted-foreground">
                        Assigning <strong>{selectedLeadIds.length}</strong> leads to this demo session.
                    </div>

                    <DialogFooter className="bg-gray-50 -mx-6 -mb-6 p-6 border-t border-gray-100 rounded-b-lg flex justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="border-blue-200 text-blue-700 hover:bg-blue-50"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                        >
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Assign Demo
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
