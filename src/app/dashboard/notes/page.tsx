"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StickyNote, Plus, Search } from "lucide-react"
import { useState } from "react"

// Mock data for demonstration
const initialNotes = [
    {
        id: 1,
        title: "Follow-up Strategy for Q1",
        content: "Focus on converting demo attendees within 48 hours. Personalized follow-up emails with course benefits.",
        category: "Strategy",
        createdAt: "2026-02-01",
        author: "Admin",
    },
    {
        id: 2,
        title: "New Course Ideas",
        content: "Consider adding AI/ML specialization course. Market research shows high demand. Estimated fee: ₹80K.",
        category: "Ideas",
        createdAt: "2026-01-28",
        author: "Admin",
    },
    {
        id: 3,
        title: "Student Feedback - Python Batch",
        content: "Students requesting more hands-on projects. Consider adding 2 capstone projects to curriculum.",
        category: "Feedback",
        createdAt: "2026-01-25",
        author: "Faculty Team",
    },
    {
        id: 4,
        title: "Marketing Campaign Notes",
        content: "LinkedIn ads performing better than Facebook. Allocate more budget to LinkedIn for next month.",
        category: "Marketing",
        createdAt: "2026-01-20",
        author: "Marketing Team",
    },
]

export default function NotesPage() {
    const [notes] = useState(initialNotes)
    const [searchQuery, setSearchQuery] = useState("")

    const filteredNotes = notes.filter(
        (note) =>
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.content.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getCategoryColor = (category: string) => {
        switch (category) {
            case "Strategy":
                return "bg-blue-100 text-blue-800"
            case "Ideas":
                return "bg-purple-100 text-purple-800"
            case "Feedback":
                return "bg-green-100 text-green-800"
            case "Marketing":
                return "bg-orange-100 text-orange-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Notes</h1>
                    <p className="text-muted-foreground mt-1">
                        Quick notes and important reminders
                    </p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                    <Plus className="w-4 h-4" />
                    New Note
                </button>
            </div>

            {/* Search Bar */}
            <Card className="shadow-lg">
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid gap-6 md:grid-cols-4">
                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
                        <StickyNote className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{notes.length}</div>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Strategy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {notes.filter((n) => n.category === "Strategy").length}
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Ideas</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {notes.filter((n) => n.category === "Ideas").length}
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Feedback</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {notes.filter((n) => n.category === "Feedback").length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Notes Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredNotes.map((note) => (
                    <Card key={note.id} className="shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                        <CardHeader className="border-b">
                            <div className="flex items-start justify-between">
                                <CardTitle className="text-lg">{note.title}</CardTitle>
                                <Badge className={getCategoryColor(note.category)}>
                                    {note.category}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                                {note.content}
                            </p>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{note.author}</span>
                                <span>
                                    {new Date(note.createdAt).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredNotes.length === 0 && (
                <Card className="shadow-lg">
                    <CardContent className="p-12 text-center">
                        <StickyNote className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No notes found matching your search.</p>
                    </CardContent>
                </Card>
            )}

            {/* Note */}
            <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                    <p className="text-sm text-blue-900">
                        💡 <strong>Coming Soon:</strong> Rich text editor, note categories, tags, and sharing capabilities will be added in the next update.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
