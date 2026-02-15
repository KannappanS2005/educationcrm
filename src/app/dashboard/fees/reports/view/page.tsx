import { db } from "@/lib/db"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PrintButton } from "@/components/fees/print-button"
import Script from "next/script"

interface SearchParams {
    month?: string
    status?: string
}

export default async function FeeReportViewPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>
}) {
    const { month, status } = await searchParams
    const monthFilter = month || new Date().toISOString().slice(0, 7)
    const statusFilter = status || "all"

    const [year, monthNum] = monthFilter.split("-").map(Number)
    const startDate = new Date(year, monthNum - 1, 1)
    const endDate = new Date(year, monthNum, 0, 23, 59, 59)

    // Fetch payments in this month (Transaction Report)
    const payments = await db.payment.findMany({
        where: {
            date: {
                gte: startDate,
                lte: endDate
            }
        },
        include: {
            student: {
                include: {
                    lead: { select: { name: true } },
                    course: { select: { code: true } },
                    payments: { select: { amount: true } }
                }
            }
        },
        orderBy: { date: 'desc' }
    })

    const reportData = payments.map(payment => {
        const totalPaid = payment.student.payments.reduce((sum, p) => sum + p.amount, 0)
        const totalFee = payment.student.totalFee
        const balance = totalFee - totalPaid
        const isFullyPaid = totalPaid >= totalFee
        const studentStatus = isFullyPaid ? "Paid" : "Partial"

        return {
            ...payment,
            studentStatus,
            totalPaid,
            balance,
            totalFee,
            amountPaid: payment.amount // Transaction amount
        }
    }).filter(item => {
        if (statusFilter === "all") return true
        if (statusFilter === "paid") return item.studentStatus === "Paid"
        if (statusFilter === "partial") return item.studentStatus === "Partial"
        return true
    })

    const totalCollection = reportData.reduce((sum, item) => sum + item.amount, 0)

    return (
        <div className="p-8 bg-white min-h-screen text-black">
            <Script
                src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"
                strategy="lazyOnload"
            />
            {/* Action Bar (No Print) */}
            <div className="mb-6 flex justify-end print:hidden">
                <PrintButton />
            </div>

            <div id="report-content">
                {/* Print Header */}
                <div className="mb-8 flex justify-between items-end border-b pb-4">
                    <div>
                        <h1 className="text-2xl font-bold uppercase tracking-wider">Fee Collection Report</h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Month: <span className="font-semibold text-black">{format(startDate, "MMMM yyyy")}</span>
                        </p>
                        <p className="text-sm text-gray-500">
                            Status Filter: <span className="font-semibold text-black capitalize">{statusFilter === 'all' ? 'Paid & Partial' : statusFilter}</span>
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Generated on</p>
                        <p className="font-medium">{format(new Date(), "PPpp")}</p>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="border p-4 rounded bg-gray-50">
                        <p className="text-sm text-gray-500 uppercase">Total Collection</p>
                        <p className="text-xl font-bold">₹{totalCollection.toLocaleString()}</p>
                    </div>
                    <div className="border p-4 rounded bg-gray-50">
                        <p className="text-sm text-gray-500 uppercase">Transactions</p>
                        <p className="text-xl font-bold">{reportData.length}</p>
                    </div>
                    {statusFilter === 'all' && (
                        <div className="border p-4 rounded bg-gray-50">
                            <p className="text-sm text-gray-500 uppercase">Fully Paid Students (Count)</p>
                            <p className="text-xl font-bold text-green-600">
                                {new Set(reportData.filter(i => i.studentStatus === 'Paid').map(i => i.student.id)).size}
                            </p>
                        </div>
                    )}
                </div>

                {/* Data Table */}
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 uppercase text-xs font-semibold text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Student Name</th>
                            <th className="px-4 py-3">Course</th>
                            <th className="px-4 py-3 text-right">Amount Paid</th>
                            <th className="px-4 py-3 text-right">Total Fee</th>
                            <th className="px-4 py-3 text-right">Balance</th>
                            <th className="px-4 py-3 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {reportData.map((item) => (
                            <tr key={item.id}>
                                <td className="px-4 py-2">{format(new Date(item.date), "dd MMM yyyy")}</td>
                                <td className="px-4 py-2 font-medium">{item.student.lead.name}</td>
                                <td className="px-4 py-2">{item.student.course.code}</td>
                                <td className="px-4 py-2 text-right font-bold">₹{item.amount.toLocaleString()}</td>
                                <td className="px-4 py-2 text-right text-gray-500">₹{item.totalFee.toLocaleString()}</td>
                                <td className="px-4 py-2 text-right text-red-500">
                                    {item.balance > 0 ? `₹${item.balance.toLocaleString()}` : '-'}
                                </td>
                                <td className="px-4 py-2 text-center">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${item.studentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {item.studentStatus}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {reportData.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 italic">
                                    No records found for the selected criteria.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Print Footer */}
                <div className="mt-8 pt-4 border-t text-xs text-gray-400 text-center print:fixed print:bottom-0 print:left-0 print:w-full">
                    CONFIDENTIAL REPORT - Generated by EduFlow CRM
                </div>
            </div>
        </div>
    )
}
