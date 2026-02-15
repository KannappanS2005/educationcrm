"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { addLeadActivity } from "@/actions/lead"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LeadActionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    leadId: string | null
    leadName: string | null
    currentStatus?: string
    onSaved?: () => void
    onConvert?: () => void
    mode?: "DEFAULT" | "DEMO"
}

export function LeadActionDialog({ open, onOpenChange, leadId, leadName, currentStatus, onSaved, onConvert, mode = "DEFAULT" }: LeadActionDialogProps) {
    const [loading, setLoading] = useState(false)
    const [type, setType] = useState("CALL") // Default activity type
    const [content, setContent] = useState("")
    const [newStatus, setNewStatus] = useState<string | undefined>(undefined)
    const [nextFollowUp, setNextFollowUp] = useState<string>("")
    const [error, setError] = useState("")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!leadId) return

        // Handle conversion
        if (newStatus === "STUDENT" && onConvert) {
            onConvert()
            // Reset form
            setContent("")
            setType("CALL")
            setNewStatus(undefined)
            setNextFollowUp("")
            return
        }

        setLoading(true)
        try {
            const result = await addLeadActivity({
                leadId,
                type: mode === "DEMO" ? "SYSTEM" : type,
                content: mode === "DEMO" ? "Status Updated from Demo Session" : content,
                updateStatus: newStatus as any,
                nextFollowUp: nextFollowUp ? new Date(nextFollowUp) : undefined
            })

            if (result.success) {
                onOpenChange(false)
                setContent("")
                setType("CALL")
                setNewStatus(undefined)
                setNextFollowUp("")
                onSaved?.()
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white text-gray-900">
                <DialogHeader>
                    <DialogTitle>Log Activity for {leadName}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700">Update Lead Status</Label>
                            <Select value={newStatus || "NO_CHANGE"} onValueChange={(val) => val === "NO_CHANGE" ? setNewStatus(undefined) : setNewStatus(val)}>
                                <SelectTrigger className={cn("w-full transition-all duration-200", newStatus ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-200" : "bg-gray-50/50 border-gray-200 hover:border-gray-300")}>
                                    <SelectValue placeholder="Select new status..." />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-gray-200 shadow-lg">
                                    <SelectItem value="NO_CHANGE" className="text-gray-500 font-medium">Keep Current Status</SelectItem>

                                    {mode === "DEFAULT" && (
                                        <>
                                            <SelectItem value="CONTACTED" className="focus:bg-indigo-50 focus:text-indigo-700 font-medium">Mark as Contacted</SelectItem>
                                            <SelectItem value="DEMO" className="focus:bg-purple-50 focus:text-purple-700 font-medium">Schedule Demo</SelectItem>
                                        </>
                                    )}

                                    {onConvert && (
                                        <SelectItem value="STUDENT" className="focus:bg-green-50 focus:text-green-700 font-medium">Mark as Student</SelectItem>
                                    )}
                                    <SelectItem value="LOST" className="focus:bg-red-50 focus:text-red-700 font-medium">Mark as Lost</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {mode === "DEFAULT" && (
                        <div className="space-y-2">
                            <Label>Notes / Details</Label>
                            <Textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="What happened during this interaction?"
                                className="min-h-[100px]"
                                required
                            />
                        </div>
                    )}

                    {mode === "DEFAULT" && newStatus !== 'DEMO' && newStatus !== 'STUDENT' && newStatus !== 'LOST' && (
                        <div className="space-y-2">
                            <Label>Next Follow-up Date</Label>
                            <input
                                type="datetime-local"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={nextFollowUp}
                                onChange={(e) => setNextFollowUp(e.target.value)}
                            />
                        </div>
                    )}

                    {newStatus === 'DEMO' && (
                        <div className="p-3 bg-purple-50 border border-purple-100 rounded-md text-sm text-purple-700">
                            <strong>Note:</strong> This lead will be moved to your <strong>Demo Sessions</strong> dashboard. You can schedule the specific session details there.
                        </div>
                    )}

                    {newStatus === 'STUDENT' && (
                        <div className="p-3 bg-green-50 border border-green-100 rounded-md text-sm text-green-700">
                            <strong>Note:</strong> You will be redirected to the <strong>Student Enrollment</strong> screen to finalize the admission details and fee.
                        </div>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {newStatus === 'STUDENT' ? "Proceed to Enroll" : "Save Log"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
