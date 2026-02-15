"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Mail, ArrowLeft, Trash2, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { SendMeetingDialog } from "./send-meeting-dialog"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { removeStudentFromBatch, updateBatchStatus, logBatchSession, deleteBatchSession } from "@/actions/batch"
import { AddStudentToBatchDialog } from "./add-student-to-batch-dialog"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface BatchDetailsProps {
    batch: any // Type this properly if possible
}

export function BatchDetails({ batch }: BatchDetailsProps) {
    const router = useRouter()
    const [selectedIds, setSelectedIds] = useState<string[]>([])
    const [showEmailDialog, setShowEmailDialog] = useState(false)
    const [deleting, setDeleting] = useState<string | null>(null)
    const [sessionDate, setSessionDate] = useState<string>(new Date().toISOString().slice(0, 16)) // Format for datetime-local
    const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false)
    const [sessionLoading, setSessionLoading] = useState(false)

    // Dialog states for actions
    const [confirmAction, setConfirmAction] = useState<'COMPLETE' | 'ARCHIVE' | null>(null)
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
    const [confirmLoading, setConfirmLoading] = useState(false)

    // Determine if using students or leads
    const isDemo = batch.type === 'DEMO'
    const people = isDemo ? batch.leads : batch.students

    const toggleSelectAll = () => {
        if (selectedIds.length === people.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(people.map((s: any) => s.id))
        }
    }

    const toggleSelect = (id: string) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        )
    }

    const handleRemoveStudent = async (studentId: string) => {
        if (!confirm("Remove student from this batch?")) return

        setDeleting(studentId)
        try {
            await removeStudentFromBatch(studentId)
            toast.success("Student removed from batch")
            router.refresh()
        } catch (error) {
            toast.error("Failed to remove student")
        } finally {
            setDeleting(null)
        }
    }

    const openConfirmDialog = (action: 'COMPLETE' | 'ARCHIVE') => {
        setConfirmAction(action)
        setIsConfirmDialogOpen(true)
    }

    const handleConfirmAction = async () => {
        if (!confirmAction) return

        setConfirmLoading(true)
        const status = confirmAction === 'COMPLETE' ? 'COMPLETED' : 'ARCHIVED'
        try {
            await updateBatchStatus(batch.id, status)
            toast.success(confirmAction === 'COMPLETE' ? "Demo marked as completed" : "Batch ended successfully")
            router.refresh()
            router.push("/dashboard/faculty/batches")
        } catch (error) {
            toast.error("Failed to update status")
        } finally {
            setConfirmLoading(false)
            setIsConfirmDialogOpen(false)
        }
    }

    const handleLogSession = async () => {
        if (!sessionDate) return
        setSessionLoading(true)
        try {
            await logBatchSession(batch.id, new Date(sessionDate))
            toast.success("Session logged successfully")
            setIsSessionDialogOpen(false)
            router.refresh()
        } catch (error) {
            toast.error("Failed to log session")
        } finally {
            setSessionLoading(false)
        }
    }

    const handleQuickSessionLog = async () => {
        if (!confirm("Confirm today's session is completed?")) return
        setSessionLoading(true)
        try {
            await logBatchSession(batch.id, new Date())
            toast.success("Today's session logged")
            router.refresh()
        } catch (error) {
            toast.error("Failed to log session")
        } finally {
            setSessionLoading(false)
        }
    }

    const handleDeleteSession = async (sessionId: string) => {
        if (!confirm("Remove this session record? This will remove it from the calendar.")) return
        setSessionLoading(true)
        try {
            const result = await deleteBatchSession(sessionId)
            if (result.success) {
                toast.success("Session removed")
                router.refresh()
            } else {
                toast.error(result.error || "Failed to remove session")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setSessionLoading(false)
        }
    }

    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard/faculty/batches">
                        <Button variant="outline" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{batch.name}</h2>
                        <p className="text-muted-foreground">
                            {batch.course.name} ({batch.course.code}) • {people.length} {isDemo ? 'Leads' : 'Students'}
                        </p>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <Clock className="mr-2 h-4 w-4" />
                                Log Session
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white dark:bg-slate-900">
                            <DialogHeader>
                                <DialogTitle>Log Session</DialogTitle>
                                <DialogDescription>
                                    Record that a class session took place.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                                <div className="flex flex-col space-y-2">
                                    <Label>Date & Time</Label>
                                    <Input
                                        type="datetime-local"
                                        value={sessionDate}
                                        onChange={(e) => setSessionDate(e.target.value)}
                                        className="block w-full border-gray-300"
                                        style={{ backgroundColor: 'white', color: 'black', opacity: 1 }}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleLogSession} disabled={sessionLoading}>
                                    {sessionLoading ? "Logging..." : "Confirm Session"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {isDemo ? (
                        <Button
                            variant="default"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => openConfirmDialog('COMPLETE')}
                        >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark Demo Done
                        </Button>
                    ) : (
                        <>
                            <Button
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={handleQuickSessionLog}
                                disabled={sessionLoading}
                            >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Today's Session Over
                            </Button>

                            <Button
                                className="bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => openConfirmDialog('ARCHIVE')}
                            >
                                <XCircle className="mr-2 h-4 w-4" />
                                End Batch
                            </Button>
                        </>
                    )}

                    <AddStudentToBatchDialog
                        batchId={batch.id}
                        courseId={batch.courseId}
                        courseName={batch.course.name}
                    />
                    {selectedIds.length > 0 && (
                        <Button onClick={() => setShowEmailDialog(true)}>
                            <Mail className="mr-2 h-4 w-4" />
                            Email Selected ({selectedIds.length})
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>{isDemo ? 'Leads' : 'Students'}</CardTitle>
                            <CardDescription>
                                Manage {isDemo ? 'leads' : 'students'} in this batch. Select to send meeting invites.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            <Checkbox
                                                checked={people.length > 0 && selectedIds.length === people.length}
                                                onCheckedChange={toggleSelectAll}
                                            />
                                        </TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {people.map((person: any) => (
                                        <TableRow key={person.id}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedIds.includes(person.id)}
                                                    onCheckedChange={() => toggleSelect(person.id)}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {isDemo ? person.name : (person.lead?.name || "Unknown")}
                                            </TableCell>
                                            <TableCell>
                                                {isDemo ? person.email : (person.lead?.email || "No Email")}
                                            </TableCell>
                                            <TableCell>
                                                {isDemo
                                                    ? new Date(person.createdAt).toLocaleDateString()
                                                    : new Date(person.enrollmentDate).toLocaleDateString()
                                                }
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {!isDemo && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-500 hover:text-red-700"
                                                        onClick={() => handleRemoveStudent(person.id)}
                                                        disabled={deleting === person.id}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {people.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                No {isDemo ? 'leads' : 'students'} in this batch.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="shadow-lg border-0 bg-slate-50/50 dark:bg-slate-900/50">
                        <CardHeader>
                            <CardTitle className="text-sm font-black uppercase tracking-widest text-gray-500">Session History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {batch.sessions?.map((session: any) => (
                                    <div key={session.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 group shadow-sm">
                                        <div>
                                            <p className="font-bold text-sm text-slate-900 dark:text-white">
                                                {new Date(session.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">
                                                {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDeleteSession(session.id)}
                                            className="h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-all rounded-lg"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                                {(!batch.sessions || batch.sessions.length === 0) && (
                                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No sessions logged</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-indigo-600 to-blue-700 text-white border-0 shadow-xl overflow-hidden relative group">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                        <CardHeader>
                            <CardTitle className="text-blue-100 text-xs font-black uppercase tracking-widest">Attendance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm mb-6 font-medium text-blue-50/80 leading-relaxed">To manage detailed records or unmark students for a specific date, use the Attendance dashboard.</p>
                            <Link href="/dashboard/faculty/attendance">
                                <Button className="w-full bg-white text-indigo-600 hover:bg-white/90 font-black rounded-xl py-6 shadow-lg shadow-indigo-900/20">
                                    Manage Attendance
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Prepare recipients list */}
            <SendMeetingDialog
                recipients={people
                    .filter((p: any) => selectedIds.includes(p.id))
                    .map((p: any) => ({
                        id: p.id,
                        email: isDemo ? p.email : (p.lead?.email || ""),
                        name: isDemo ? p.name : (p.lead?.name || "Student")
                    }))
                }
                open={showEmailDialog}
                onOpenChange={setShowEmailDialog}
            />

            <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
                <DialogContent className="bg-white dark:bg-slate-900">
                    <DialogHeader>
                        <DialogTitle>
                            {confirmAction === 'COMPLETE' ? "Mark Demo as Completed" : "End Batch"}
                        </DialogTitle>
                        <DialogDescription>
                            {confirmAction === 'COMPLETE'
                                ? "This will change the batch status to 'Completed'. It will still be visible in your history."
                                : "Are you sure you want to CLOSE this batch? It will be removed from your active batch list."
                            }
                        </DialogDescription>
                    </DialogHeader>

                    {confirmAction === 'ARCHIVE' && (
                        <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-md border border-amber-200">
                            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                            <p className="text-sm text-amber-800">
                                This action cannot be easily undone.
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>Cancel</Button>
                        <Button
                            className={cn(
                                confirmAction === 'ARCHIVE' ? "bg-red-600 hover:bg-red-700 text-white" : "bg-green-600 hover:bg-green-700 text-white"
                            )}
                            onClick={handleConfirmAction}
                            disabled={confirmLoading}
                        >
                            {confirmLoading ? "Processing..." : (confirmAction === 'COMPLETE' ? "Confirm Completion" : "End Batch")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
