import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { LeadStatus } from "@prisma/client"
import { ConvertDialog } from "@/components/leads/convert-dialog"
import { StatusChange } from "@/components/leads/status-change"
import { ArrowLeft, Phone, Mail, Calendar, User as UserIcon } from "lucide-react"
import Link from "next/link"

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
    const lead = await db.lead.findUnique({
        where: { id: params.id },
        include: {
            counselor: true,
            interestedCourse: true,
            student: true,
            activities: {
                orderBy: { timestamp: 'desc' },
                include: { creator: true } // Assuming creator relation exists or handled
            }
        }
    })

    if (!lead) notFound()

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/leads">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">{lead.name}</h1>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Phone className="w-3 h-3" /> {lead.phone} |
                        <Mail className="w-3 h-3 ml-2" /> {lead.email || "No Email"}
                    </div>
                </div>
                <div className="ml-auto flex gap-2">
                    <Badge className="text-lg px-4" variant={lead.status === 'STUDENT' ? 'secondary' : 'default'}>
                        {lead.status}
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left Column: Details */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Lead Info</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted-foreground">Interested Course</p>
                                    <p className="font-medium">{lead.interestedCourse?.name || "General Inquiry"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Source</p>
                                    <p className="font-medium">{lead.source}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Counselor</p>
                                    <p className="font-medium">{lead.counselor?.name || "Unassigned"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Joined At</p>
                                    <p className="font-medium">{lead.joinedAt ? new Date(lead.joinedAt).toLocaleDateString() : "-"}</p>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between border-t pt-6">
                            {lead.status !== 'STUDENT' && (
                                <>
                                    <StatusChange leadId={lead.id} currentStatus={lead.status} />
                                    <ConvertDialog lead={lead} />
                                </>
                            )}
                            {lead.status === 'STUDENT' && (
                                <Link href={`/dashboard/students/${lead.student?.id}`}>
                                    <Button variant="secondary">View Student Profile</Button>
                                </Link>
                            )}
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Activity Timeline</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {lead.activities.map((act) => (
                                    <div key={act.id} className="flex gap-4 border-b pb-4 last:border-0">
                                        <div className="text-xs text-muted-foreground whitespace-nowrap w-24">
                                            {new Date(act.timestamp).toLocaleString()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">{act.type.replace('_', ' ')}</p>
                                            <p className="text-sm text-muted-foreground">{act.content}</p>
                                        </div>
                                    </div>
                                ))}
                                {lead.activities.length === 0 && <p className="text-muted-foreground">No activity yet.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Actions / Notes (Placeholder for now) */}
                <div className="space-y-6">
                    {/* Add Note Component could go here */}
                </div>
            </div>
        </div>
    )
}
