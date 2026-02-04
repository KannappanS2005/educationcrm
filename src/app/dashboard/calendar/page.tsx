"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar as CalendarIcon, Clock, Users } from "lucide-react"
import { useState } from "react"

// Mock data for demonstration
const upcomingEvents = [
    {
        id: 1,
        title: "Demo Session - Web Development",
        date: "2026-02-05",
        time: "10:00 AM",
        type: "Demo",
        attendees: 5,
        counselor: "John Doe",
    },
    {
        id: 2,
        title: "Follow-up Call - Data Science Leads",
        date: "2026-02-05",
        time: "2:00 PM",
        type: "Follow-up",
        attendees: 3,
        counselor: "Jane Smith",
    },
    {
        id: 3,
        title: "Course Orientation - Python Batch",
        date: "2026-02-06",
        time: "11:00 AM",
        type: "Orientation",
        attendees: 12,
        counselor: "Admin",
    },
    {
        id: 4,
        title: "Parent Meeting - MBA Program",
        date: "2026-02-07",
        time: "3:00 PM",
        type: "Meeting",
        attendees: 2,
        counselor: "Sarah Johnson",
    },
]

export default function CalendarPage() {
    const [selectedDate, setSelectedDate] = useState(new Date())

    const getEventTypeColor = (type: string) => {
        switch (type) {
            case "Demo":
                return "bg-blue-100 text-blue-800"
            case "Follow-up":
                return "bg-yellow-100 text-yellow-800"
            case "Orientation":
                return "bg-green-100 text-green-800"
            case "Meeting":
                return "bg-purple-100 text-purple-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Calendar</h1>
                    <p className="text-muted-foreground mt-1">
                        Schedule and manage events, demos, and meetings
                    </p>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-2">
                    {upcomingEvents.length} Upcoming Events
                </Badge>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Today's Events</CardTitle>
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">2</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Scheduled for today
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">This Week</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{upcomingEvents.length}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Events scheduled
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Attendees</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {upcomingEvents.reduce((sum, e) => sum + e.attendees, 0)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Expected participants
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Upcoming Events */}
            <Card className="shadow-xl">
                <CardHeader className="border-b">
                    <CardTitle>Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="space-y-4">
                        {upcomingEvents.map((event) => (
                            <div
                                key={event.id}
                                className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex-shrink-0">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex flex-col items-center justify-center text-white">
                                        <div className="text-xs font-medium">
                                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                                        </div>
                                        <div className="text-2xl font-bold">
                                            {new Date(event.date).getDate()}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="font-semibold text-lg">{event.title}</h3>
                                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {event.time}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    {event.attendees} attendees
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Assigned to: {event.counselor}
                                            </p>
                                        </div>
                                        <Badge className={getEventTypeColor(event.type)}>
                                            {event.type}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Note */}
            <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                    <p className="text-sm text-blue-900">
                        💡 <strong>Coming Soon:</strong> Full calendar integration with Google Calendar, event creation, and automated reminders will be available in the next update.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
