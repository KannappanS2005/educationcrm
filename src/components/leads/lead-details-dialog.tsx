"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Lead, LeadStatus } from "@prisma/client"
import { Mail, Phone, BookOpen, MapPin, Calendar, User, Clock, FileText, UserPlus, RefreshCw } from "lucide-react"

interface LeadDetailsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    lead: (Lead & {
        interestedCourse: { name: string } | null
        counselor?: { name: string } | null
        activities?: { type: string; content: string; createdAt: Date }[]
    }) | null
    onEdit?: () => void
}

export function LeadDetailsDialog({ open, onOpenChange, lead, onEdit }: LeadDetailsDialogProps) {
    if (!lead) return null

    const getStatusColor = (status: LeadStatus) => {
        switch (status) {
            case "NEW": return "bg-blue-100 text-blue-800"
            case "CONTACTED": return "bg-yellow-100 text-yellow-800"
            case "DEMO": return "bg-purple-100 text-purple-800"
            case "STUDENT": return "bg-green-100 text-green-800"
            case "LOST": return "bg-red-100 text-red-800"
            default: return "bg-gray-100 text-gray-800"
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto bg-white">
                <DialogHeader className="border-b pb-4">
                    <DialogTitle className="text-2xl font-bold">Lead Details</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Header Info */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    {lead.name}
                                </h2>
                                <Badge className={`${getStatusColor(lead.status)} text-sm px-3 py-1`}>
                                    {lead.status.replace(/_/g, " ")}
                                </Badge>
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
                                    <a href={`mailto:${lead.email}`} className="text-primary hover:underline font-medium">
                                        {lead.email || 'Not provided'}
                                    </a>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                <Phone className="w-5 h-5 text-gray-400" />
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <a href={`tel:${lead.phone}`} className="text-gray-900 font-medium">
                                        {lead.phone}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Course & Source Information */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <BookOpen className="w-5 h-5" />
                                <span className="font-semibold">Interested Course</span>
                            </div>
                            <p className="text-lg font-bold text-gray-900">
                                {lead.interestedCourse?.name || 'Not specified'}
                            </p>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <MapPin className="w-5 h-5" />
                                <span className="font-semibold">Lead Source</span>
                            </div>
                            <p className="text-lg font-bold text-gray-900">
                                {lead.source.replace(/_/g, " ")}
                            </p>
                        </div>
                    </div>

                    {/* Counselor Information */}
                    {lead.counselor && (
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <User className="w-5 h-5" />
                                <span className="font-semibold">Assigned Counselor</span>
                            </div>
                            <p className="text-lg font-bold text-gray-900">{lead.counselor.name}</p>
                        </div>
                    )}

                    {/* Timeline Information */}
                    <div className="bg-white border border-gray-200 rounded-lg p-5">
                        <h3 className="font-semibold text-lg text-gray-900 mb-4 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            Timeline
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Created On</p>
                                    <p className="font-medium text-gray-900">
                                        {new Date(lead.createdAt).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>
                            {lead.joinedAt && (
                                <div className="flex items-center gap-3">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-500">Joined On</p>
                                        <p className="font-medium text-gray-900">
                                            {new Date(lead.joinedAt).toLocaleDateString('en-US', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Activity History */}
                    {lead.activities && lead.activities.length > 0 && (
                        <div className="bg-white border border-gray-200 rounded-lg p-5">
                            <h3 className="font-semibold text-lg text-gray-900 mb-4">
                                Activity History
                            </h3>
                            <div className="space-y-4">
                                {lead.activities.slice(0, 5).map((activity, index) => {
                                    const getActivityDetails = (content: string, type: string) => {
                                        let icon = <FileText className="w-4 h-4 text-gray-500" />
                                        let formattedContent = content
                                        let bg = "bg-gray-100"

                                        if (type === 'CALL') {
                                            icon = <Phone className="w-4 h-4 text-blue-600" />
                                            bg = "bg-blue-100"
                                        } else if (type === 'EMAIL') {
                                            icon = <Mail className="w-4 h-4 text-yellow-600" />
                                            bg = "bg-yellow-100"
                                        } else if (content.includes("Counselor assigned via bulk action")) {
                                            icon = <UserPlus className="w-4 h-4 text-purple-600" />
                                            formattedContent = "Counselor Assigned (Bulk Action)"
                                            bg = "bg-purple-100"
                                        } else if (content.includes("Status updated")) {
                                            icon = <RefreshCw className="w-4 h-4 text-green-600" />
                                            bg = "bg-green-100"
                                        }

                                        return { icon, formattedContent, bg }
                                    }

                                    const { icon, formattedContent, bg } = getActivityDetails(activity.content, activity.type)

                                    return (
                                        <div key={index} className="flex gap-3 items-start">
                                            <div className={`mt-0.5 p-1.5 rounded-full flex-shrink-0 ${bg}`}>
                                                {icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate" title={formattedContent}>
                                                    {formattedContent}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {new Date(activity.createdAt).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}


                </div>
            </DialogContent>
        </Dialog>
    )
}
