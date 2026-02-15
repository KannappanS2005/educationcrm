import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, CreditCard, DollarSign } from "lucide-react"
import Link from "next/link"
import { PaymentDialog } from "@/components/students/payment-dialog"

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const student = await db.student.findUnique({
        where: { id },
        include: {
            lead: { include: { counselor: true } },
            course: true,
            payments: {
                orderBy: { date: 'desc' },
                include: { receivedBy: true }
            }
        }
    })

    if (!student) notFound()

    const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0)
    const pending = student.totalFee - totalPaid
    const progress = Math.min((totalPaid / student.totalFee) * 100, 100)

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/students">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">{student.lead.name}</h1>
                    <p className="text-muted-foreground">{student.course.name} Batch</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Fee Summary Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Fee Status</CardTitle>
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold mb-2">₹{totalPaid.toLocaleString()} <span className="text-muted-foreground text-lg font-normal">/ ₹{student.totalFee.toLocaleString()}</span></div>

                        {/* Simple Progress Bar */}
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground mt-2">
                            <span>Paid: {progress.toFixed(0)}%</span>
                            <span>Pending: ₹{pending.toLocaleString()}</span>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <PaymentDialog studentId={student.id} studentName={student.lead.name} pendingAmount={pending} />
                    </CardFooter>
                </Card>

                {/* Student/Lead Info Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Phone:</span>
                            <span>{student.lead.phone}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Email:</span>
                            <span>{student.lead.email || "-"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Counselor:</span>
                            <span>{student.lead.counselor?.name || "Unassigned"}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Enrollment Date:</span>
                            <span>{new Date(student.enrollmentDate).toLocaleDateString()}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Payment History */}
            <Card>
                <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Method</TableHead>
                                <TableHead>Recieved By</TableHead>
                                <TableHead>Remarks</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {student.payments.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">₹{p.amount.toLocaleString()}</TableCell>
                                    <TableCell>{p.method}</TableCell>
                                    <TableCell>{p.receivedBy?.name}</TableCell>
                                    <TableCell className="text-muted-foreground">{p.remarks || "-"}</TableCell>
                                </TableRow>
                            ))}
                            {student.payments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-muted-foreground">No payments recorded yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
