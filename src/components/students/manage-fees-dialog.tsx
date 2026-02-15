"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useTransition } from "react"
import { recordPayment, reschedulePayment } from "@/actions/payment"
import { PaymentMethod } from "@prisma/client"
import { PlusCircle, History, Receipt, AlertCircle, CreditCard, CalendarClock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Payment {
    id: string
    amount: number
    date: Date | string
    method: string
    remarks?: string | null
}

interface ManageFeesDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    student?: {
        id: string
        name: string
        totalFee: number
        payments: Payment[]
        nextPaymentDate?: Date | string | null
    }
}

export function ManageFeesDialog({ open, onOpenChange, student }: ManageFeesDialogProps) {
    const [amount, setAmount] = useState<number>(0)
    const [method, setMethod] = useState<PaymentMethod>("UPI")
    const [remarks, setRemarks] = useState("")
    const [nextPaymentDate, setNextPaymentDate] = useState<Date | undefined>(undefined)
    const [isPending, startTransition] = useTransition()
    const [activeTab, setActiveTab] = useState("pay")

    if (!student) return null

    const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0)
    const pendingAmount = student.totalFee - totalPaid

    const handleAction = () => {
        if (activeTab === "pay") {
            if (amount <= 0) {
                alert("Amount must be greater than 0")
                return
            }
            startTransition(async () => {
                const res = await recordPayment(student.id, Number(amount), method, remarks, nextPaymentDate)
                if (res.success) {
                    handleSuccess()
                } else {
                    alert("Error recording payment")
                }
            })
        } else {
            // Reschedule
            if (!nextPaymentDate) {
                alert("Please select a new due date")
                return
            }
            startTransition(async () => {
                const res = await reschedulePayment(student.id, nextPaymentDate, remarks)
                if (res.success) {
                    handleSuccess()
                } else {
                    alert("Error rescheduling")
                }
            })
        }
    }

    const handleSuccess = () => {
        setAmount(0)
        setRemarks("")
        setNextPaymentDate(undefined)
        setActiveTab("pay")
        window.location.reload()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto bg-white">
                <DialogHeader>
                    <DialogTitle className="text-xl flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-primary" />
                        Manage Fees - {student.name}
                    </DialogTitle>
                    <DialogDescription>
                        View payment history, record transactions, or reschedule installments.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                    {/* Left Column: Summary & Actions */}
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="bg-gradient-to-br from-white to-slate-50 border rounded-xl shadow-sm overflow-hidden">
                            {/* Header */}
                            <div className="p-4 border-b bg-white/50">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Student</span>
                                <span className="text-xl font-bold text-gray-900 block">{student.name}</span>
                            </div>

                            {/* Financials Grid */}
                            <div className="grid grid-cols-3 divide-x border-b">
                                <div className="p-4 text-center">
                                    <span className="text-xs text-gray-500 block mb-1">Total Fee</span>
                                    <span className="font-semibold text-gray-900 block">₹{student.totalFee.toLocaleString()}</span>
                                </div>
                                <div className="p-4 text-center bg-green-50/30">
                                    <span className="text-xs text-green-700 block mb-1">Paid</span>
                                    <span className="font-bold text-green-700 block">₹{totalPaid.toLocaleString()}</span>
                                </div>
                                <div className="p-4 text-center bg-red-50/30">
                                    <span className="text-xs text-red-700 block mb-1">Pending</span>
                                    <span className="font-bold text-red-700 block">₹{pendingAmount.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Next Due Date Footer */}
                            {student.nextPaymentDate && (
                                <div className="p-3 bg-orange-50/50 flex justify-between items-center">
                                    <span className="text-xs font-semibold text-orange-800 uppercase tracking-wider">Next Due Date</span>
                                    <span className="font-bold text-orange-900 flex items-center gap-1.5 text-sm">
                                        <History className="w-3.5 h-3.5" />
                                        {new Date(student.nextPaymentDate).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Action Tabs */}
                        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <div className="p-1 bg-gray-50/50 border-b">
                                    <TabsList className="grid w-full grid-cols-2 p-1 h-auto bg-gray-200/50 rounded-lg">
                                        <TabsTrigger
                                            value="pay"
                                            className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm py-2.5 flex items-center justify-center gap-2 transition-all"
                                        >
                                            <CreditCard className="w-4 h-4" />
                                            <span className="font-medium">Record Payment</span>
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="reschedule"
                                            className="data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm py-2.5 flex items-center justify-center gap-2 transition-all"
                                        >
                                            <CalendarClock className="w-4 h-4" />
                                            <span className="font-medium">Not Paid / Reschedule</span>
                                        </TabsTrigger>
                                    </TabsList>
                                </div>

                                <div className="p-5">
                                    <TabsContent value="pay" className="space-y-5 mt-0">
                                        <div className="grid grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Amount</Label>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-2.5 text-gray-500 font-medium">₹</span>
                                                    <Input
                                                        type="number"
                                                        value={amount || ''}
                                                        onChange={(e) => setAmount(Number(e.target.value))}
                                                        placeholder="0.00"
                                                        className="pl-7 font-semibold text-lg"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Method</Label>
                                                <Select onValueChange={(v) => setMethod(v as PaymentMethod)} defaultValue={method}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="CASH">Cash</SelectItem>
                                                        <SelectItem value="UPI">UPI / GPay</SelectItem>
                                                        <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                                                        <SelectItem value="CHEQUE">Cheque</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Next Installment Due</Label>
                                            <Input
                                                type="date"
                                                value={nextPaymentDate ? nextPaymentDate.toISOString().split('T')[0] : ''}
                                                onChange={(e) => setNextPaymentDate(e.target.value ? new Date(e.target.value) : undefined)}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Remarks</Label>
                                            <Input
                                                value={remarks}
                                                onChange={(e) => setRemarks(e.target.value)}
                                                placeholder="Transaction ID, specific notes..."
                                            />
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="reschedule" className="space-y-5 mt-0">
                                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-4 flex gap-3 items-start">
                                            <div className="bg-orange-100 p-2 rounded-full shrink-0">
                                                <AlertCircle className="w-5 h-5 text-orange-600" />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-semibold text-orange-900">Payment Not Received</h4>
                                                <p className="text-sm text-orange-700 mt-1">
                                                    Reschedule the follow-up for a later date. No payment record will be created.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">New Due Date <span className="text-red-500">*</span></Label>
                                            <Input
                                                type="date"
                                                value={nextPaymentDate ? nextPaymentDate.toISOString().split('T')[0] : ''}
                                                onChange={(e) => setNextPaymentDate(e.target.value ? new Date(e.target.value) : undefined)}
                                                required
                                                className="h-11"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Reason / Remarks</Label>
                                            <Input
                                                value={remarks}
                                                onChange={(e) => setRemarks(e.target.value)}
                                                placeholder="e.g. Student requested more time..."
                                            />
                                        </div>
                                    </TabsContent>
                                </div>
                            </Tabs>
                        </div>
                    </div>

                    {/* Right Column: History */}
                    <div className="border rounded-lg flex flex-col h-[600px]">
                        <div className="p-3 border-b bg-gray-50 flex items-center gap-2">
                            <History className="w-4 h-4 text-gray-500" />
                            <h3 className="font-semibold text-sm">Payment History</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto p-0">
                            {student.payments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4 text-center">
                                    <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                                    <p className="text-sm">No payments recorded yet.</p>
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-500 bg-gray-50 sticky top-0">
                                        <tr>
                                            <th className="px-3 py-2 font-medium">Date</th>
                                            <th className="px-3 py-2 font-medium">Method</th>
                                            <th className="px-3 py-2 font-medium text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {student.payments.map((p) => (
                                            <tr key={p.id}>
                                                <td className="px-3 py-2">
                                                    <div className="font-medium text-gray-900">
                                                        {new Date(p.date).toLocaleDateString()}
                                                    </div>
                                                    {p.remarks && <div className="text-[10px] text-gray-500 truncate max-w-[100px]">{p.remarks}</div>}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <Badge variant="outline" className="text-[10px] px-1 py-0 h-5">
                                                        {p.method}
                                                    </Badge>
                                                </td>
                                                <td className="px-3 py-2 text-right font-medium text-green-700">
                                                    ₹{p.amount.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter className="sm:justify-between flex-row items-center gap-4 border-t pt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Close</Button>
                    <Button onClick={handleAction} disabled={isPending} className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white">
                        {isPending ? "Processing..." : (activeTab === 'pay' ? "Save Payment & Update" : "Update Due Date")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
