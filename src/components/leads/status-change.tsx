"use client"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { updateLeadStatus } from "@/actions/lead"
import { LeadStatus } from "@prisma/client"
import { useTransition } from "react"
import { ChevronDown } from "lucide-react"

export function StatusChange({ leadId, currentStatus }: { leadId: string, currentStatus: string }) {
    const [isPending, startTransition] = useTransition()

    const handleStatusChange = (status: LeadStatus) => {
        startTransition(async () => {
            await updateLeadStatus(leadId, status)
        })
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={isPending}>
                    Change Status <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleStatusChange("CONTACTED")}>Mark Contacted</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("DEMO")}>Mark Demo</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("LOST")} className="text-red-600">Mark Lost</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
