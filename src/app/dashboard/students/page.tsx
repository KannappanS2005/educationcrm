import { db } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Role } from "@prisma/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Link from "next/link"

export default async function StudentsPage() {
    const session = await getServerSession(authOptions)
    if (!session?.user) return null

    const user = session.user
    const where: any = {}

    // RBAC: Logic mirrored from metrics-service
    if (user.role === Role.COUNSELOR) {
        where.lead = { counselorId: user.id }
    } else if (user.role === Role.FACULTY) {
        where.course = { facultyId: user.id } // Assuming relation exists or using simple course mapping
        // If course relation isn't direct on user, we might strictly filter by enrolled course
    }

    const students = await db.student.findMany({
        where,
        include: {
            lead: true,
            course: true,
            payments: true
        },
        orderBy: { enrollmentDate: 'desc' }
    })

    // Helper to calc status
    const getFeeStatus = (total: number, payments: any[]) => {
        const paid = payments.reduce((sum, p) => sum + p.amount, 0)
        if (paid >= total) return "PAID"
        if (paid === 0) return "PENDING"
        return "PARTIAL"
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Students</h2>
                <p className="text-muted-foreground">Enrolled students and fee status</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Enrolled Students</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Course</TableHead>
                                <TableHead>Fee Status</TableHead>
                                <TableHead>Paid / Total</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {students.map((student) => {
                                const paid = student.payments.reduce((sum, p) => sum + p.amount, 0)
                                const status = getFeeStatus(student.totalFee, student.payments)

                                return (
                                    <TableRow key={student.id}>
                                        <TableCell className="font-medium">
                                            <div>{student.lead.name}</div>
                                            <div className="text-xs text-muted-foreground">{student.lead.phone}</div>
                                        </TableCell>
                                        <TableCell>{student.course.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={status === 'PAID' ? 'default' : status === 'PARTIAL' ? 'secondary' : 'destructive'}>
                                                {status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            ₹{paid.toLocaleString()} / ₹{student.totalFee.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/dashboard/students/${student.id}`}>
                                                <Button variant="ghost" size="sm">Manage</Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                            {students.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No students found.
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
