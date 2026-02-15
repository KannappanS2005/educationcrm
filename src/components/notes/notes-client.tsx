"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StickyNote, Plus, Search, Trash2, Calendar, Flag, Edit2, AlertCircle } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { NoteDialog } from "./note-dialog"
import { deleteNote, markNoteAsRead } from "@/actions/note"

interface Note {
    id: string
    title: string
    content: string
    category: string
    priority: string
    dueDate: Date | null
    isRead: boolean
    createdAt: Date
}

interface NotesClientProps {
    initialNotes: Note[]
}

export function NotesClient({ initialNotes }: NotesClientProps) {
    const [notes, setNotes] = useState(initialNotes)
    const [searchQuery, setSearchQuery] = useState("")
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingNote, setEditingNote] = useState<Note | undefined>(undefined)
    const [isDeleting, setIsDeleting] = useState<string | null>(null)

    const filteredNotes = notes.filter(
        (note) =>
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleDelete = async (noteId: string) => {
        if (!confirm("Are you sure you want to delete this note?")) return
        setIsDeleting(noteId)
        try {
            const result = await deleteNote(noteId)
            if (result.success) {
                setNotes(notes.filter(n => n.id !== noteId))
                window.location.reload()
            }
        } finally {
            setIsDeleting(null)
        }
    }

    const handleEdit = (note: Note) => {
        setEditingNote(note)
        setDialogOpen(true)
        // Also mark as read if editing
        if (shouldShowNotification(note)) {
            handleMarkAsRead(note.id)
        }
    }

    const handleCreate = () => {
        setEditingNote(undefined)
        setDialogOpen(true)
    }

    const handleMarkAsRead = async (noteId: string) => {
        try {
            await markNoteAsRead(noteId)
            // Optimistic update
            setNotes(notes.map(n => n.id === noteId ? { ...n, isRead: true } : n))
            window.location.reload() // Ensure fresh data
        } catch (error) {
            console.error("Failed to mark note as read", error)
        }
    }

    const shouldShowNotification = (note: Note) => {
        if (note.priority !== 'HIGH' || note.isRead || !note.dueDate) return false

        const now = new Date()
        const due = new Date(note.dueDate)
        const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

        // Show if due today (0) or tomorrow (1)
        return diffDays >= 0 && diffDays <= 1
    }

    const getCategoryColor = (category: string) => {
        switch (category) {
            case "Strategy": return "bg-sky-100 text-sky-800 border-sky-200"
            case "Ideas": return "bg-purple-100 text-purple-800 border-purple-200"
            case "Feedback": return "bg-pink-100 text-pink-800 border-pink-200"
            case "Todo": return "bg-amber-100 text-amber-800 border-amber-200"
            case "Meeting": return "bg-indigo-100 text-indigo-800 border-indigo-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "HIGH": return "text-red-500 bg-red-50"
            case "MEDIUM": return "text-yellow-600 bg-yellow-50"
            case "LOW": return "text-green-600 bg-green-50"
            default: return "text-gray-500 bg-gray-50"
        }
    }


    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-10 p-1"
        >
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/20 dark:border-slate-800/50 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />

                <div className="relative z-10">
                    <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white flex items-center gap-3">
                        <div className="p-3 bg-blue-600 rounded-2xl shadow-xl shadow-blue-200 dark:shadow-none">
                            <StickyNote className="w-7 h-7 text-white" />
                        </div>
                        My Notes
                    </h1>
                    <p className="text-slate-500 font-medium mt-2 max-w-xs uppercase text-[10px] tracking-[0.2em]">
                        Your personal digital engine for ideas and tasks
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto relative z-10">
                    {/* Search Bar Integrated in Header */}
                    <div className="relative group/search min-w-[300px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search your thoughts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 h-12 bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-800/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all font-medium text-sm placeholder:text-slate-400"
                        />
                    </div>

                    <Button
                        onClick={handleCreate}
                        className="h-12 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-xl shadow-blue-200 dark:shadow-none transition-all active:scale-95 flex items-center gap-2 font-bold"
                    >
                        <Plus className="w-5 h-5 stroke-[3px]" />
                        <span>Create Note</span>
                    </Button>
                </div>
            </div>

            {/* Notes Grid */}
            <AnimatePresence mode="popLayout">
                <motion.div
                    layout
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                    {filteredNotes.map((note) => (
                        <motion.div
                            layout
                            key={note.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            whileHover={{ y: -8 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="h-full"
                        >
                            <Card
                                className={`h-full border-0 shadow-xl glass rounded-[2rem] overflow-hidden relative group bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border border-white/20 dark:border-slate-800/50 flex flex-col transition-all duration-500 hover:shadow-blue-500/10 ${shouldShowNotification(note) ? "ring-2 ring-red-500 shadow-red-500/10" : ""}`}
                                onClick={() => shouldShowNotification(note) && handleMarkAsRead(note.id)}
                            >
                                {shouldShowNotification(note) && (
                                    <div className="absolute top-4 right-4 bg-red-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg z-10 animate-pulse">
                                        Urgent
                                    </div>
                                )}

                                <CardHeader className="pb-4 space-y-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <CardTitle className="text-xl font-bold text-slate-900 dark:text-white line-clamp-2 leading-tight tracking-tight">
                                            {note.title}
                                        </CardTitle>
                                        {note.priority && note.priority !== 'MEDIUM' && (
                                            <div className={`p-2 rounded-xl shrink-0 ${getPriorityColor(note.priority)} shadow-sm`} title={`Priority: ${note.priority}`}>
                                                <Flag className="w-4 h-4 fill-current" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline" className={`${getCategoryColor(note.category)} text-[10px] uppercase font-black tracking-widest px-2.5 py-1 border-0 rounded-lg shadow-sm`}>
                                            {note.category}
                                        </Badge>
                                        {note.dueDate && (
                                            <Badge variant="secondary" className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-lg gap-1.5 border-0 ${shouldShowNotification(note) ? "bg-red-500 text-white shadow-lg shadow-red-200 dark:shadow-none" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>
                                                <Calendar className="w-3 h-3" />
                                                {new Date(note.dueDate).toLocaleDateString()}
                                            </Badge>
                                        )}
                                    </div>
                                </CardHeader>

                                <CardContent className="flex-1 flex flex-col">
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-8 line-clamp-6 whitespace-pre-wrap leading-relaxed font-medium">
                                        {note.content}
                                    </p>

                                    <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Created</span>
                                            <span className="text-xs font-bold text-slate-500">{new Date(note.createdAt).toLocaleDateString()}</span>
                                        </div>

                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => { e.stopPropagation(); handleEdit(note); }}
                                                className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-all"
                                            >
                                                <Edit2 className="w-4.5 h-4.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }}
                                                disabled={isDeleting === note.id}
                                                className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 transition-all"
                                            >
                                                <Trash2 className="w-4.5 h-4.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>

                                {/* Hover Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatePresence>

            {filteredNotes.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-24 bg-white/30 dark:bg-slate-900/30 backdrop-blur-md rounded-[3rem] border border-white/20 dark:border-slate-800 border-dashed"
                >
                    <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-3xl mb-4">
                        <StickyNote className="w-12 h-12 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">No notes discovered</h3>
                    <p className="text-slate-500 mt-2 font-medium">
                        {notes.length === 0 ? "Be the first to capture an idea" : "We couldn't find what you're looking for"}
                    </p>
                </motion.div>
            )}

            <NoteDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                onSaved={() => window.location.reload()}
                note={editingNote}
            />
        </motion.div>
    )
}
