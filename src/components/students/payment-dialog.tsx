"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useTransition } from "react"
import { recordPayment } from "@/actions/payment"
import { PaymentMethod } from "@prisma/client"
import { PlusCircle } from "lucide-react"

export function PaymentDialog({ studentId, studentName, pendingAmount }: { studentId: string, studentName: string, pendingAmount: number }) {
    const [open, setOpen] = useState(false)
    const [amount, setAmount] = useState(pendingAmount > 0 ? pendingAmount : 0) // Default to full pending
    const [method, setMethod] = useState<PaymentMethod>("UPI")
    const [remarks, setRemarks] = useState("")
    const [isPending, startTransition] = useTransition()

    const handlePayment = () => {
        if (amount <= 0) {
            alert("Amount must be greater than 0")
            return
        }

        startTransition(async () => {
            const res = await recordPayment(studentId, Number(amount), method, remarks)
            if (res.success) {
                setOpen(false)
                setRemarks("")
            } else {
                alert("Error recording payment")
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> Record New Payment
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Record Payment</DialogTitle>
                    <DialogDescription>
                        Add a payment for <strong>{studentName}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">
                            Amount
                        </Label>
                        <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            className="col-span-3"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="method" className="text-right">
                            Method
                        </Label>
                        <Select onValueChange={(v) => setMethod(v as PaymentMethod)} defaultValue={method}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select method" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="CASH">Cash</SelectItem>
                                <SelectItem value="UPI">UPI / GPay</SelectItem>
                                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                                <SelectItem value="CHEQUE">Cheque</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="remarks" className="text-right">
                            Remarks
                        </Label>
                        <Input
                            id="remarks"
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="Transaction ID, etc."
                            className="col-span-3"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handlePayment} disabled={isPending}>
                        {isPending ? "Recording..." : "Save Payment"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
