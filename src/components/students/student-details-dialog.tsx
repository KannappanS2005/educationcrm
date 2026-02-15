"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Mail, Phone, BookOpen, User, Clock, IndianRupee, GraduationCap } from "lucide-react"

interface StudentDetailsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void

    student: any
    hideFees?: boolean
}

export function StudentDetailsDialog({ open, onOpenChange, student, hideFees = false }: StudentDetailsDialogProps) {
    if (!student) return null

    // Calculate payment status
    const paid = student.payments?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0
    const total = student.totalFee
    const pending = total - paid

    let status = "PENDING"
    let statusColor = "bg-red-100 text-red-800"

    if (paid >= total) {
        status = "PAID"
        statusColor = "bg-green-100 text-green-800"
    } else if (paid > 0) {
        status = "PARTIAL"
        statusColor = "bg-yellow-100 text-yellow-800"
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto bg-white">
                <DialogHeader className="border-b pb-4">
                    <DialogTitle className="text-2xl font-bold">Student Details</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Header Info */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    {student.lead.name}
                                </h2>
                                <div className="flex gap-2">
                                    {!hideFees && (
                                        <Badge className={`${statusColor} text-sm px-3 py-1`}>
                                            {status}
                                        </Badge>
                                    )}
                                    <Badge variant="outline" className="bg-white">
                                        {student.course.name}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white border border-gray-200 rounded-lg p-5">
                        <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" />
                            Contact Information
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Mail className="w-5 h-5 text-gray-400" />
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500">Email</p>
                                    <a href={`mailto:${student.lead.email}`} className="text-primary hover:underline font-medium">
                                        {student.lead.email || 'Not provided'}
                                    </a>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Phone className="w-5 h-5 text-gray-400" />
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <a href={`tel:${student.lead.phone}`} className="text-gray-900 font-medium">
                                        {student.lead.phone}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Faculty & Course Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <User className="w-5 h-5" />
                                <span className="font-semibold">Faculty</span>
                            </div>
                            <p className="text-lg font-bold text-gray-900">
                                {student.faculty?.name || 'Not Assigned'}
                            </p>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <BookOpen className="w-5 h-5" />
                                <span className="font-semibold">Source</span>
                            </div>
                            <p className="text-lg font-bold text-gray-900">
                                {student.lead.source || 'Manual'}
                            </p>
                        </div>
                    </div>

                    {/* Payment Information - Hidden if hideFees is true */}
                    {!hideFees && (
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                                <IndianRupee className="w-5 h-5 text-primary" />
                                Payment Status
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <p className="text-xs text-green-600 mb-1">Paid Amount</p>
                                    <p className="text-xl font-bold text-green-700">₹{paid.toLocaleString()}</p>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <p className="text-xs text-blue-600 mb-1">Total Fee</p>
                                    <p className="text-xl font-bold text-blue-700">₹{student.totalFee.toLocaleString()}</p>
                                </div>
                                <div className="p-3 bg-red-50 rounded-lg">
                                    <p className="text-xs text-red-600 mb-1">Pending</p>
                                    <p className="text-xl font-bold text-red-700">₹{pending.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Timeline Information */}
                    <div className="bg-white border border-gray-200 rounded-lg p-5">
                        <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary" />
                            Timeline
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <GraduationCap className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Enrolled On</p>
                                    <p className="font-medium text-gray-900">
                                        {new Date(student.enrollmentDate).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>
            </DialogContent>
        </Dialog>
    )
}
