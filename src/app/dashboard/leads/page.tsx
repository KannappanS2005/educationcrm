import { getLeads } from "@/actions/lead"
import { Search } from "@/components/ui/search"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RefreshCw, Plus } from "lucide-react"
import Link from "next/link" // Or use a Dialog for Create Lead

export default async function LeadsPage({
    searchParams,
}: {
    searchParams: { status?: string; search?: string }
}) {
    const leads = await getLeads({
        status: searchParams.status,
        search: searchParams.search
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Leads</h2>
                    <p className="text-muted-foreground">Manage your inquiries and pipeline</p>
                </div>
                <div className="flex gap-2">
                    {/* Sync Button */}
                    <form action="/api/sync" method="POST">
                        {/* Note: In a real app we'd use a client component with useFormStatus for loading state */}
                        <Button variant="outline" type="submit">
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Sync Google Sheet
                        </Button>
                    </form>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Lead
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>All Leads</CardTitle>
                    <Search placeholder="Search name or phone..." />
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Course Interest</TableHead>
                                <TableHead>Counselor</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leads.map((lead: any) => (
                                <TableRow key={lead.id}>
                                    <TableCell className="font-medium">
                                        <div>{lead.name}</div>
                                        <div className="text-xs text-muted-foreground">{lead.phone}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            lead.status === 'NEW' ? 'default' :
                                                lead.status === 'STUDENT' ? 'secondary' : 'outline'
                                        }>
                                            {lead.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{lead.interestedCourse?.name || "-"}</TableCell>
                                    <TableCell>{lead.counselor?.name || "Unassigned"}</TableCell>
                                    <TableCell>{new Date(lead.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm">View</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {leads.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                        No leads found. Try syncing!
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
