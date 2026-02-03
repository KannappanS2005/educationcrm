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
import { useState, useTransition } from "react"
import { convertLeadToStudent } from "@/actions/student"
import { useRouter } from "next/navigation"

export function ConvertDialog({ lead }: { lead: any }) {
    const [open, setOpen] = useState(false)
    const [fee, setFee] = useState(lead.interestedCourse?.fees || 0)
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleConvert = () => {
        if (!lead.interestedCourseId) {
            alert("Please assign a course first!")
            return
        }

        startTransition(async () => {
            const res = await convertLeadToStudent(lead.id, Number(fee), lead.interestedCourseId)
            if (res.success) {
                setOpen(false)
                // Redirect will happen or revalidate
            } else {
                alert("Error converting")
            }
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Convert to Student</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Convert to Student</DialogTitle>
                    <DialogDescription>
                        This will create a student record for <strong>{lead.name}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="course" className="text-right">
                            Course
                        </Label>
                        <Input id="course" value={lead.interestedCourse?.name} disabled className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="fee" className="text-right">
                            Total Fee
                        </Label>
                        <Input
                            id="fee"
                            type="number"
                            value={fee}
                            onChange={(e) => setFee(Number(e.target.value))}
                            className="col-span-3"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit" onClick={handleConvert} disabled={isPending}>
                        {isPending ? "Converting..." : "Confirm & Create Student"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
