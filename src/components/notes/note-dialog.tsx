"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createNote, updateNote } from "@/actions/note"
import { Loader2, Calendar as CalendarIcon, Flag } from "lucide-react"

interface NoteDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSaved?: () => void
    note?: any // Optional note for editing
}

export function NoteDialog({ open, onOpenChange, onSaved, note }: NoteDialogProps) {
    const [loading, setLoading] = useState(false)
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [category, setCategory] = useState("General")
    const [priority, setPriority] = useState("MEDIUM")
    const [dueDate, setDueDate] = useState("")

    // Initialize form when opening for edit
    useEffect(() => {
        if (open && note) {
            setTitle(note.title)
            setContent(note.content)
            setCategory(note.category)
            setPriority(note.priority)
            setDueDate(note.dueDate ? new Date(note.dueDate).toISOString().split('T')[0] : "")
        } else if (open && !note) {
            // Reset for new note
            setTitle("")
            setContent("")
            setCategory("General")
            setPriority("MEDIUM")
            setDueDate("")
        }
    }, [open, note])

    const getDateLabel = () => {
        switch (category) {
            case "Todo": return "Due Date"
            case "Meeting": return "Meeting Date"
            case "Feedback": return "Received Date"
            default: return "Target Date"
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const dateObj = dueDate ? new Date(dueDate) : undefined
            let result;

            if (note) {
                result = await updateNote(note.id, { title, content, category, priority, dueDate: dateObj })
            } else {
                result = await createNote({ title, content, category, priority, dueDate: dateObj })
            }

            if (result.success) {
                onOpenChange(false)
                onSaved?.()
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl bg-white text-gray-900">
                <DialogHeader>
                    <DialogTitle className="text-xl">{note ? "Edit Note" : "Create New Note"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                    <SelectItem value="General">General</SelectItem>
                                    <SelectItem value="Strategy">Strategy</SelectItem>
                                    <SelectItem value="Ideas">Ideas</SelectItem>
                                    <SelectItem value="Feedback">Feedback</SelectItem>
                                    <SelectItem value="Todo">Todo</SelectItem>
                                    <SelectItem value="Meeting">Meeting</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="priority">Priority</Label>
                            <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent className="bg-white">
                                    <SelectItem value="LOW">Low</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HIGH">High</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Q3 Planning Session"
                            required
                            className="text-lg font-medium"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="date">{getDateLabel()}</Label>
                        <div className="relative">
                            <Input
                                id="date"
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="pl-10"
                            />
                            <CalendarIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                        <p className="text-xs text-gray-500">
                            Optional. Helps in sorting and reminders.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content">Content & Details</Label>
                        <Textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Write detailed notes here..."
                            className="min-h-[150px] resize-none"
                            required
                        />
                    </div>

                    <DialogFooter className="pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {note ? "Update Note" : "Save Note"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
