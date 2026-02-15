"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ExternalLink, Calendar, Clock, Save, ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { updateTestResults } from "@/actions/test"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface TestGradingClientProps {
    test: any // Using any to match the complex Prisma include return type
}

export function TestGradingClient({ test }: TestGradingClientProps) {
    const [marks, setMarks] = useState<Record<string, number>>(() => {
        const initial: Record<string, number> = {}
        test.results.forEach((r: any) => {
            const attendeeId = r.studentId || r.leadId
            if (attendeeId) initial[attendeeId] = r.marksObtained
        })
        return initial
    })
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleMarksChange = (studentId: string, value: string) => {
        const numValue = parseFloat(value)
        if (!isNaN(numValue)) {
            setMarks(prev => ({ ...prev, [studentId]: numValue }))
        } else if (value === "") {
            // Handle clearing input? tough with number type. 
            // Better to keep previous or just let it be invalid until fixed
            // For now, let's just not update if invalid
        }
    }

    const handleSave = async () => {
        setLoading(true)
        try {
            // Need to know if an ID is a student or Lead
            const students = test.batch.students.map((s: any) => s.id)
            const leads = test.batch.leads.map((l: any) => l.id)

            const resultsToSave = Object.entries(marks).map(([attendeeId, mark]) => ({
                attendeeId,
                isLead: leads.includes(attendeeId),
                marks: mark
            }))

            const result = await updateTestResults(test.id, resultsToSave)

            if (result.success) {
                toast.success("Grades saved successfully!")
                router.refresh()
            } else {
                toast.error("Failed to save grades")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    const allAttendees = [
        ...test.batch.students.map((s: any) => ({
            id: s.id,
            name: s.lead.name,
            email: s.lead.email,
            isStudent: true
        })),
        ...test.batch.leads.map((l: any) => ({
            id: l.id,
            name: l.name,
            email: l.email,
            isStudent: false
        }))
    ].sort((a, b) => a.name.localeCompare(b.name))

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/faculty/tests">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">{test.title}</h1>
                    <div className="flex items-center gap-4 text-muted-foreground text-sm mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(test.date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {test.duration || "N/A"}</span>
                        <Badge variant="outline">{test.totalMarks} Marks</Badge>
                        <Badge className={
                            test.status === 'PUBLISHED' ? 'bg-blue-100 text-blue-700' :
                                test.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-gray-100'
                        }>{test.status}</Badge>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Attendance & Grading</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {allAttendees.map((attendee) => (
                                <div key={attendee.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-slate-900 dark:text-white">{attendee.name}</p>
                                            {!attendee.isStudent && (
                                                <Badge variant="secondary" className="text-[9px] font-black uppercase text-indigo-600 bg-indigo-50">Demo Attendee</Badge>
                                            )}
                                        </div>
                                        <p className="text-[10px] font-medium text-slate-500">{attendee.email || "No email provided"}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                className="w-24 text-right pr-8 font-black text-indigo-600 focus:ring-indigo-500"
                                                placeholder="0"
                                                value={marks[attendee.id] ?? ""}
                                                onChange={(e) => handleMarksChange(attendee.id, e.target.value)}
                                                max={test.totalMarks}
                                                min={0}
                                            />
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300">
                                                /
                                            </div>
                                        </div>
                                        <span className="text-xs font-black text-slate-400 w-8">{test.totalMarks}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Test Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-xs text-muted-foreground">Batch</Label>
                                <p className="font-medium">{test.batch.name}</p>
                            </div>
                            {test.link && (
                                <div>
                                    <Label className="text-xs text-muted-foreground">Link</Label>
                                    <a href={test.link} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline mt-1 break-all text-sm">
                                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                                        {test.link}
                                    </a>
                                </div>
                            )}
                            {test.description && (
                                <div>
                                    <Label className="text-xs text-muted-foreground">Description</Label>
                                    <p className="text-sm mt-1 whitespace-pre-wrap">{test.description}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Button className="w-full" size="lg" onClick={handleSave} disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Grades
                    </Button>
                </div>
            </div>
        </div>
    )
}
